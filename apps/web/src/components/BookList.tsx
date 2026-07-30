import { Book } from '@/lib/types';
import { BookCard } from './BookCard';
import { BookCardSkeleton } from './BookCardSkeleton';

interface BookListProps {
  books: Book[];
  isLoading: boolean;
  isError: boolean;
  onSelect: (book: Book) => void;
}

export function BookList({ books, isLoading, isError, onSelect }: BookListProps) {
  if (isError) {
    return <p className="py-12 text-center text-red-600">Couldn&apos;t load books. Try again in a moment.</p>;
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <BookCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return <p className="py-12 text-center text-neutral-500">No books match these filters. Try widening your search.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => (
        <BookCard key={book.id} book={book} onSelect={onSelect} />
      ))}
    </div>
  );
}
