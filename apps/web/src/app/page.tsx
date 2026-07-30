import { Suspense } from 'react';
import { BookCatalog } from '@/components/BookCatalog';

// BookCatalog reads useSearchParams (via useBookFilters), which requires a
// Suspense boundary during static generation.
export default function HomePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-neutral-500">Loading…</div>}>
      <BookCatalog />
    </Suspense>
  );
}
