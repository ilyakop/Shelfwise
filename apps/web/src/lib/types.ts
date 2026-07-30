export const GENRES = [
  'Fiction',
  'Non-Fiction',
  'Science Fiction',
  'Fantasy',
  'Mystery',
  'Thriller',
  'Romance',
  'Horror',
  'Biography',
  'History',
  'Poetry',
  'Self-Help',
] as const;

export type Genre = (typeof GENRES)[number];

export type SortField = 'title' | 'year' | 'rating';
export type SortDirection = 'asc' | 'desc';

export interface Book {
  id: string;
  title: string;
  author: string;
  genres: string[];
  publishedYear: number;
  rating: number;
  pageCount: number;
  coverColor: string;
  inStock: boolean;
  isFavorite: boolean;
  description: string;
}

export interface PaginatedBooks {
  items: Book[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Shape the search UI mutates; every field maps 1:1 to a URL search param. */
export interface BookFilters {
  query: string;
  genres: Genre[];
  minRating: number;
  maxRating: number;
  sortBy: SortField;
  sortDir: SortDirection;
  page: number;
}

export const DEFAULT_FILTERS: BookFilters = {
  query: '',
  genres: [],
  minRating: 0,
  maxRating: 5,
  sortBy: 'title',
  sortDir: 'asc',
  page: 1,
};
