import { BookFilters, PaginatedBooks } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message =
      body && typeof body === 'object' && 'message' in body
        ? String((body as { message: unknown }).message)
        : response.statusText;
    throw new ApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

function buildSearchParams(filters: BookFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query) params.set('query', filters.query);
  if (filters.genres.length > 0) params.set('genres', filters.genres.join(','));
  if (filters.minRating > 0) params.set('minRating', String(filters.minRating));
  if (filters.maxRating < 5) params.set('maxRating', String(filters.maxRating));
  params.set('sortBy', filters.sortBy);
  params.set('sortDir', filters.sortDir);
  params.set('page', String(filters.page));
  params.set('limit', '12');
  return params;
}

export async function fetchBooks(filters: BookFilters): Promise<PaginatedBooks> {
  const response = await fetch(`${API_URL}/books?${buildSearchParams(filters)}`);
  return handleResponse<PaginatedBooks>(response);
}

export async function toggleFavorite(bookId: string): Promise<{ isFavorite: boolean }> {
  const response = await fetch(`${API_URL}/books/${bookId}/favorite`, { method: 'PATCH' });
  return handleResponse<{ isFavorite: boolean }>(response);
}
