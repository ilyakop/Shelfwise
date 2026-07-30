'use client';

import { useEffect, useReducer, useRef } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { GENRES, Genre, SortDirection, SortField } from '@/lib/types';

export interface FilterDraft {
  query: string;
  genres: Genre[];
  minRating: number;
  maxRating: number;
  sortBy: SortField;
  sortDir: SortDirection;
}

type FilterAction =
  | { type: 'SET_QUERY'; query: string }
  | { type: 'TOGGLE_GENRE'; genre: Genre }
  | { type: 'SET_RATING_RANGE'; minRating: number; maxRating: number }
  | { type: 'SET_SORT'; sortBy: SortField; sortDir: SortDirection }
  | { type: 'RESET' };

const EMPTY_DRAFT: FilterDraft = {
  query: '',
  genres: [],
  minRating: 0,
  maxRating: 5,
  sortBy: 'title',
  sortDir: 'asc',
};

function filterReducer(state: FilterDraft, action: FilterAction): FilterDraft {
  switch (action.type) {
    case 'SET_QUERY':
      return { ...state, query: action.query };
    case 'TOGGLE_GENRE': {
      const isSelected = state.genres.includes(action.genre);
      return {
        ...state,
        genres: isSelected ? state.genres.filter((g) => g !== action.genre) : [...state.genres, action.genre],
      };
    }
    case 'SET_RATING_RANGE':
      // Keep min/max from crossing over each other regardless of which handle moved.
      return {
        ...state,
        minRating: Math.min(action.minRating, action.maxRating),
        maxRating: Math.max(action.minRating, action.maxRating),
      };
    case 'SET_SORT':
      return { ...state, sortBy: action.sortBy, sortDir: action.sortDir };
    case 'RESET':
      return EMPTY_DRAFT;
    default:
      return state;
  }
}

interface BookFilterPanelProps {
  initialFilters: FilterDraft;
  onChange: (filters: FilterDraft) => void;
}

/**
 * Owns five interdependent fields as one reducer instead of five useStates:
 * a "reset" has to touch all of them atomically, and the rating range needs
 * min/max to stay coupled. The search box is debounced internally so typing
 * feels instant while still only notifying the parent (and thus firing a
 * network request) once the user pauses.
 */
export function BookFilterPanel({ initialFilters, onChange }: BookFilterPanelProps) {
  const [draft, dispatch] = useReducer(filterReducer, initialFilters);
  const debouncedQuery = useDebouncedValue(draft.query, 300);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onChange({ ...draft, query: debouncedQuery });
    // `draft` is intentionally omitted: only these fields should trigger a
    // parent notification, and including the whole object would also fire
    // on every keystroke via `draft.query` before it's debounced.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, draft.genres, draft.minRating, draft.maxRating, draft.sortBy, draft.sortDir]);

  return (
    <div className="mb-6 space-y-4 rounded-lg border border-neutral-200 p-4">
      <input
        type="search"
        value={draft.query}
        onChange={(e) => dispatch({ type: 'SET_QUERY', query: e.target.value })}
        placeholder="Search by title or author…"
        aria-label="Search books"
        className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
      />

      <fieldset>
        <legend className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">Genres</legend>
        <div className="flex flex-wrap gap-3">
          {GENRES.map((genre) => (
            <label key={genre} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={draft.genres.includes(genre)}
                onChange={() => dispatch({ type: 'TOGGLE_GENRE', genre })}
              />
              {genre}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          Min rating: {draft.minRating.toFixed(1)}
          <input
            type="range"
            min={0}
            max={5}
            step={0.5}
            value={draft.minRating}
            onChange={(e) =>
              dispatch({ type: 'SET_RATING_RANGE', minRating: Number(e.target.value), maxRating: draft.maxRating })
            }
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          Max rating: {draft.maxRating.toFixed(1)}
          <input
            type="range"
            min={0}
            max={5}
            step={0.5}
            value={draft.maxRating}
            onChange={(e) =>
              dispatch({ type: 'SET_RATING_RANGE', minRating: draft.minRating, maxRating: Number(e.target.value) })
            }
          />
        </label>
      </div>

      <div className="flex items-center justify-between">
        <select
          aria-label="Sort by"
          value={`${draft.sortBy}:${draft.sortDir}`}
          onChange={(e) => {
            const [sortBy, sortDir] = e.target.value.split(':') as [SortField, SortDirection];
            dispatch({ type: 'SET_SORT', sortBy, sortDir });
          }}
          className="rounded border border-neutral-300 px-2 py-1 text-sm"
        >
          <option value="title:asc">Title (A–Z)</option>
          <option value="title:desc">Title (Z–A)</option>
          <option value="year:desc">Newest first</option>
          <option value="year:asc">Oldest first</option>
          <option value="rating:desc">Highest rated</option>
          <option value="rating:asc">Lowest rated</option>
        </select>

        <button
          type="button"
          onClick={() => dispatch({ type: 'RESET' })}
          className="text-sm text-neutral-500 underline"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}
