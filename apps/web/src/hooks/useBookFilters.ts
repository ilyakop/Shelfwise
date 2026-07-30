'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { BookFilters, DEFAULT_FILTERS, GENRES, Genre, SortDirection, SortField } from '@/lib/types';

const SORT_FIELDS: readonly SortField[] = ['title', 'year', 'rating'];
const SORT_DIRECTIONS: readonly SortDirection[] = ['asc', 'desc'];

function clampNumber(raw: string | null, fallback: number, min: number, max: number): number {
  if (raw === null) return fallback;
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

/** Pure so it can be unit-tested without mounting next/navigation. */
export function parseFilters(params: URLSearchParams): BookFilters {
  const genres = (params.get('genres')?.split(',') ?? []).filter((value): value is Genre =>
    (GENRES as readonly string[]).includes(value),
  );

  const sortByParam = params.get('sortBy');
  const sortBy = SORT_FIELDS.includes(sortByParam as SortField) ? (sortByParam as SortField) : DEFAULT_FILTERS.sortBy;

  const sortDirParam = params.get('sortDir');
  const sortDir = SORT_DIRECTIONS.includes(sortDirParam as SortDirection)
    ? (sortDirParam as SortDirection)
    : DEFAULT_FILTERS.sortDir;

  return {
    query: params.get('query') ?? DEFAULT_FILTERS.query,
    genres: genres.length > 0 ? genres : DEFAULT_FILTERS.genres,
    minRating: clampNumber(params.get('minRating'), DEFAULT_FILTERS.minRating, 0, 5),
    maxRating: clampNumber(params.get('maxRating'), DEFAULT_FILTERS.maxRating, 0, 5),
    sortBy,
    sortDir,
    page: Math.max(1, clampNumber(params.get('page'), DEFAULT_FILTERS.page, 1, Number.MAX_SAFE_INTEGER)),
  };
}

export function serializeFilters(filters: BookFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query) params.set('query', filters.query);
  if (filters.genres.length > 0) params.set('genres', filters.genres.join(','));
  if (filters.minRating !== DEFAULT_FILTERS.minRating) params.set('minRating', String(filters.minRating));
  if (filters.maxRating !== DEFAULT_FILTERS.maxRating) params.set('maxRating', String(filters.maxRating));
  if (filters.sortBy !== DEFAULT_FILTERS.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.sortDir !== DEFAULT_FILTERS.sortDir) params.set('sortDir', filters.sortDir);
  if (filters.page !== DEFAULT_FILTERS.page) params.set('page', String(filters.page));
  return params;
}

interface UseBookFiltersResult {
  filters: BookFilters;
  setFilters: (partial: Partial<BookFilters>) => void;
  resetFilters: () => void;
}

/** Reads/writes BookFilters as the source of truth in the URL so filters survive refresh and back/forward. */
export function useBookFilters(): UseBookFiltersResult {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const setFilters = useCallback(
    (partial: Partial<BookFilters>) => {
      const next: BookFilters = {
        ...filters,
        ...partial,
        // Changing any filter other than the page itself returns to page 1 —
        // otherwise narrowing a filter can strand the user on a now out-of-range page.
        page: 'page' in partial ? (partial.page ?? DEFAULT_FILTERS.page) : DEFAULT_FILTERS.page,
      };
      // push (not replace): each filter change must be its own history entry,
      // or the back button exits the app instead of undoing the last filter.
      router.push(`${pathname}?${serializeFilters(next).toString()}`, { scroll: false });
    },
    [filters, pathname, router],
  );

  const resetFilters = useCallback(() => {
    router.push(pathname, { scroll: false });
  }, [pathname, router]);

  return { filters, setFilters, resetFilters };
}
