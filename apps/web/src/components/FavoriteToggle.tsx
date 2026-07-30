'use client';

import { useFavoriteMutation } from '@/hooks/useFavoriteMutation';
import { Book } from '@/lib/types';

/** The star flips the instant you click — see useFavoriteMutation for the optimistic write and rollback. */
export function FavoriteToggle({ book }: { book: Book }) {
  const mutation = useFavoriteMutation();

  return (
    <button
      type="button"
      onClick={() => mutation.mutate(book)}
      aria-pressed={book.isFavorite}
      aria-label={book.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      className="text-lg leading-none"
    >
      {book.isFavorite ? '★' : '☆'}
    </button>
  );
}
