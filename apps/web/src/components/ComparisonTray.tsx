'use client';

import { COMPARISON_TRAY_MAX, useComparisonTray } from '@/store/comparisonTray';

/** Cross-cutting UI: visible from anywhere on the page regardless of which BookCard added a book. */
export function ComparisonTray() {
  const books = useComparisonTray((state) => state.books);
  const remove = useComparisonTray((state) => state.remove);
  const clear = useComparisonTray((state) => state.clear);

  if (books.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white p-4 shadow-lg">
      <div className="mx-auto flex max-w-5xl items-center gap-3 overflow-x-auto">
        <span className="shrink-0 text-sm font-medium">
          Compare ({books.length}/{COMPARISON_TRAY_MAX})
        </span>
        {books.map((book) => (
          <div key={book.id} className="flex shrink-0 items-center gap-2 rounded border border-neutral-300 px-3 py-2 text-sm">
            <span>{book.title}</span>
            <span className="text-neutral-400">★ {book.rating.toFixed(1)}</span>
            <span className="text-neutral-400">{book.pageCount}p</span>
            <button type="button" onClick={() => remove(book.id)} aria-label={`Remove ${book.title} from comparison`}>
              ×
            </button>
          </div>
        ))}
        <button type="button" onClick={clear} className="ml-auto shrink-0 text-sm text-neutral-500 underline">
          Clear
        </button>
      </div>
    </div>
  );
}
