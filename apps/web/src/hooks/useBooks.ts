import { useQuery } from '@tanstack/react-query';
import { fetchBooks } from '@/lib/api-client';
import { BookFilters, PaginatedBooks } from '@/lib/types';

/** Thin wrapper: the query key is the full filter object, so any change refetches automatically. */
export function useBooks(filters: BookFilters) {
  return useQuery<PaginatedBooks>({
    queryKey: ['books', filters],
    queryFn: () => fetchBooks(filters),
    // Keeps the previous page's results on screen while the next page loads,
    // instead of flashing a skeleton on every pagination click.
    placeholderData: (previousData) => previousData,
  });
}
