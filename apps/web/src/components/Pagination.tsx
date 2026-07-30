interface PaginationProps {
  page: number;
  totalPages: number;
  isFetchingNextPage: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, isFetchingNextPage, onPageChange }: PaginationProps) {
  return (
    <div className="mt-6 flex items-center justify-center gap-3 text-sm">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="rounded border border-neutral-300 px-3 py-1 disabled:opacity-40"
      >
        Previous
      </button>
      <span className={isFetchingNextPage ? 'text-neutral-400' : undefined}>
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="rounded border border-neutral-300 px-3 py-1 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
