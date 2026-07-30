'use client';

import { useState } from 'react';
import { useBookFilters } from '@/hooks/useBookFilters';
import { useBooks } from '@/hooks/useBooks';
import { Book } from '@/lib/types';
import { BookDetailModal } from './BookDetailModal';
import { BookFilterPanel, type FilterDraft } from './BookFilterPanel';
import { BookList } from './BookList';
import { ComparisonTray } from './ComparisonTray';
import { Pagination } from './Pagination';

/** Orchestrates URL-synced filters, the query, and the detail modal. Presentation lives in the child components. */
export function BookCatalog() {
  const { filters, setFilters } = useBookFilters();
  const { data, isLoading, isError, isPlaceholderData } = useBooks(filters);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const handleFilterChange = (next: FilterDraft): void => setFilters(next);

  // Derived from the live query data (not a copied-on-click snapshot) so that
  // an optimistic mutation — e.g. the favorite toggle — updates the modal the
  // same render it updates the grid, instead of only the card behind it.
  const selectedBook: Book | null = data?.items.find((book) => book.id === selectedBookId) ?? null;

  return (
    <main className="mx-auto max-w-5xl px-4 pb-32 pt-8">
      <h1 className="text-2xl font-semibold">Shelfwise</h1>
      <p className="mb-6 text-sm text-neutral-500">Search and filter a catalog of 150 books.</p>

      <BookFilterPanel initialFilters={filters} onChange={handleFilterChange} />

      <BookList
        books={data?.items ?? []}
        isLoading={isLoading}
        isError={isError}
        onSelect={(book) => setSelectedBookId(book.id)}
      />

      {data && data.total > 0 && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          isFetchingNextPage={isPlaceholderData}
          onPageChange={(page) => setFilters({ page })}
        />
      )}

      <BookDetailModal book={selectedBook} onClose={() => setSelectedBookId(null)} />
      <ComparisonTray />
    </main>
  );
}
