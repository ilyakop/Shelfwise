'use client';

import { Book } from '@/lib/types';
import { FavoriteToggle } from './FavoriteToggle';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
}

export function BookDetailModal({ book, onClose }: BookDetailModalProps) {
  if (!book) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={book.title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">{book.title}</h2>
            <p className="text-sm text-neutral-500">
              {book.author} · {book.publishedYear}
            </p>
          </div>
          <FavoriteToggle book={book} />
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {book.genres.map((genre) => (
            <span key={genre} className="rounded-full bg-neutral-100 px-2 py-1 text-xs">
              {genre}
            </span>
          ))}
        </div>

        <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">{book.description}</p>

        <button type="button" onClick={onClose} className="mt-6 rounded border border-neutral-300 px-3 py-1 text-sm">
          Close
        </button>
      </div>
    </div>
  );
}
