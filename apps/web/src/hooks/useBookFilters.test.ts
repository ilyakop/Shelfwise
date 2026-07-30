import { act, renderHook } from '@testing-library/react';
import { DEFAULT_FILTERS } from '@/lib/types';
import { parseFilters, serializeFilters, useBookFilters } from './useBookFilters';

const push = jest.fn();
const replace = jest.fn();
let currentParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => '/',
  useSearchParams: () => currentParams,
}));

describe('parseFilters', () => {
  it('falls back to defaults for an empty query string', () => {
    expect(parseFilters(new URLSearchParams())).toEqual(DEFAULT_FILTERS);
  });

  it('parses a fully-specified query string', () => {
    const params = new URLSearchParams('query=dune&genres=Fantasy,Horror&minRating=3&sortBy=rating&sortDir=desc&page=2');
    expect(parseFilters(params)).toEqual({
      query: 'dune',
      genres: ['Fantasy', 'Horror'],
      minRating: 3,
      maxRating: 5,
      sortBy: 'rating',
      sortDir: 'desc',
      page: 2,
    });
  });

  it('drops unknown genres and falls back on an invalid sort field', () => {
    const params = new URLSearchParams('genres=Fantasy,NotAGenre&sortBy=popularity');
    const result = parseFilters(params);
    expect(result.genres).toEqual(['Fantasy']);
    expect(result.sortBy).toBe('title');
  });

  it('clamps an out-of-range rating instead of accepting it verbatim', () => {
    expect(parseFilters(new URLSearchParams('minRating=99')).minRating).toBe(5);
  });
});

describe('serializeFilters', () => {
  it('omits keys that match the default values', () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe('');
  });

  it('includes only the fields that differ from the defaults', () => {
    const params = serializeFilters({ ...DEFAULT_FILTERS, query: 'dune', page: 2 });
    expect(params.get('query')).toBe('dune');
    expect(params.get('page')).toBe('2');
    expect(params.has('sortBy')).toBe(false);
  });
});

describe('useBookFilters', () => {
  beforeEach(() => {
    push.mockClear();
    replace.mockClear();
    currentParams = new URLSearchParams('sortBy=rating');
  });

  it('resets the page to 1 when a non-page filter changes', () => {
    currentParams = new URLSearchParams('sortBy=rating&page=3');
    const { result } = renderHook(() => useBookFilters());

    act(() => result.current.setFilters({ query: 'dune' }));

    const [calledUrl] = push.mock.calls[0] as [string];
    expect(calledUrl).toContain('query=dune');
    expect(calledUrl).not.toContain('page=');
  });

  it('honors an explicit page change without resetting it', () => {
    const { result } = renderHook(() => useBookFilters());

    act(() => result.current.setFilters({ page: 4 }));

    const [calledUrl] = push.mock.calls[0] as [string];
    expect(calledUrl).toContain('page=4');
  });

  // Regression test for a real bug: setFilters previously called router.replace,
  // so filter changes never created history entries and the back button exited
  // the app instead of undoing the last filter (verified live in a browser).
  it('uses router.push (not replace) so a filter change is undoable with the back button', () => {
    const { result } = renderHook(() => useBookFilters());

    act(() => result.current.setFilters({ query: 'dune' }));

    expect(push).toHaveBeenCalledTimes(1);
    expect(replace).not.toHaveBeenCalled();
  });

  it('resetFilters also uses router.push', () => {
    const { result } = renderHook(() => useBookFilters());

    act(() => result.current.resetFilters());

    expect(push).toHaveBeenCalledWith('/', { scroll: false });
    expect(replace).not.toHaveBeenCalled();
  });
});
