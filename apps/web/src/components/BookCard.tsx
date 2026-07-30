'use client';

import { COMPARISON_TRAY_MAX, useComparisonTray } from '@/store/comparisonTray';
import { Book } from '@/lib/types';
import { FavoriteToggle } from './FavoriteToggle';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
}

export function BookCard({ book, onSelect }: BookCardProps) {
  const books = useComparisonTray((state) => state.books);
  const toggleBook = useComparisonTray((state) => state.toggleBook);
  const isCompared = books.some((b) => b.id === book.id);
  const compareDisabled = !isCompared && books.length >= COMPARISON_TRAY_MAX;

  return (
    <div className="flex flex-col rounded-lg border border-neutral-200 p-4 shadow-sm">
      <button type="button" onClick={() => onSelect(book)} className="text-left">
        <div className="mb-3 h-24 w-full rounded" style={{ backgroundColor: book.coverColor }} aria-hidden="true" />
        <h3 className="font-medium">{book.title}</h3>
        <p className="text-sm text-neutral-500">
          {book.author} · {book.publishedYear}
        </p>
        <p className="text-sm text-neutral-500">
          ★ {book.rating.toFixed(1)} · {book.pageCount}p{book.inStock ? '' : ' · Out of stock'}
        </p>
      </button>

      <div className="mt-3 flex items-center justify-between">
        <FavoriteToggle book={book} />
        <label className="flex items-center gap-1.5 text-xs text-neutral-500">
          <input
            type="checkbox"
            checked={isCompared}
            disabled={compareDisabled}
            onChange={() => toggleBook(book)}
          />
          Compare
        </label>
      </div>
    </div>
  );
}
