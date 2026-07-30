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

export enum BookSortField {
  TITLE = 'title',
  YEAR = 'year',
  RATING = 'rating',
}

export enum SortDirection {
  ASC = 'asc',
  DESC = 'desc',
}

export const GENRE_POOL = [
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

export type Genre = (typeof GENRE_POOL)[number];
