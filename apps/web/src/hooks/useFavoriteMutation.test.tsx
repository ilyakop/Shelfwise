import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { toggleFavorite } from '@/lib/api-client';
import { Book, PaginatedBooks } from '@/lib/types';
import { useFavoriteMutation } from './useFavoriteMutation';

jest.mock('@/lib/api-client', () => ({ toggleFavorite: jest.fn() }));
const mockToggleFavorite = toggleFavorite as jest.MockedFunction<typeof toggleFavorite>;

const book: Book = {
  id: 'book-1',
  title: 'Test Title',
  author: 'Test Author',
  genres: ['Fiction'],
  publishedYear: 2000,
  rating: 4,
  pageCount: 300,
  coverColor: '#000000',
  inStock: true,
  isFavorite: false,
  description: 'A test book.',
};

const CACHE_KEY = ['books', 'seeded-query'];

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const seed: PaginatedBooks = { items: [book], total: 1, page: 1, limit: 12, totalPages: 1 };
  queryClient.setQueryData(CACHE_KEY, seed);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  const readCachedFavorite = (): boolean | undefined =>
    queryClient.getQueryData<PaginatedBooks>(CACHE_KEY)?.items[0]?.isFavorite;

  return { queryClient, wrapper, readCachedFavorite };
}

describe('useFavoriteMutation', () => {
  afterEach(() => jest.clearAllMocks());

  it('flips isFavorite in the cache immediately, before the request resolves', async () => {
    const { wrapper, readCachedFavorite } = setup();
    let resolveRequest: (value: { isFavorite: boolean }) => void = () => {};
    mockToggleFavorite.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const { result } = renderHook(() => useFavoriteMutation(), { wrapper });
    result.current.mutate(book);

    // The cache flips optimistically while the mocked request is still pending.
    await waitFor(() => expect(readCachedFavorite()).toBe(true));

    resolveRequest({ isFavorite: true });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(readCachedFavorite()).toBe(true);
  });

  it('rolls back the optimistic update when the request fails', async () => {
    const { wrapper, readCachedFavorite } = setup();
    let rejectRequest: (error: Error) => void = () => {};
    mockToggleFavorite.mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectRequest = reject;
      }),
    );

    const { result } = renderHook(() => useFavoriteMutation(), { wrapper });
    result.current.mutate(book);

    // Confirm the optimistic flip happened while the request is still pending...
    await waitFor(() => expect(readCachedFavorite()).toBe(true));

    // ...then fail the request and confirm the cache reverts.
    rejectRequest(new Error('network error'));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(readCachedFavorite()).toBe(false);
  });
});
