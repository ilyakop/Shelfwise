import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { toggleFavorite } from '@/lib/api-client';
import { Book, PaginatedBooks } from '@/lib/types';

interface MutationContext {
  snapshots: [QueryKey, PaginatedBooks | undefined][];
}

/** Optimistically flips a book's favorite star across every cached search-result page, rolling back on failure. */
export function useFavoriteMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ isFavorite: boolean }, Error, Book, MutationContext>({
    mutationFn: (book) => toggleFavorite(book.id),
    onMutate: async (book) => {
      await queryClient.cancelQueries({ queryKey: ['books'] });

      const snapshots = queryClient.getQueriesData<PaginatedBooks>({ queryKey: ['books'] });
      snapshots.forEach(([queryKey, data]) => {
        if (!data) return;
        queryClient.setQueryData<PaginatedBooks>(queryKey, {
          ...data,
          items: data.items.map((item) => (item.id === book.id ? { ...item, isFavorite: !item.isFavorite } : item)),
        });
      });

      return { snapshots };
    },
    onError: (_error, _book, context) => {
      context?.snapshots.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
}
