import { Injectable } from '@nestjs/common';
import type { Book as PrismaBook, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Book, BookSortField, SortDirection } from './entities/book.entity';

export interface BookFilter {
  query?: string;
  genres?: string[];
  minRating?: number;
  maxRating?: number;
  yearFrom?: number;
  yearTo?: number;
}

export interface BookSort {
  field: BookSortField;
  direction: SortDirection;
}

export interface CreateBookInput {
  title: string;
  author: string;
  genres: string[];
  publishedYear: number;
  rating: number;
  pageCount: number;
  coverColor: string;
  inStock: boolean;
  description: string;
}

const SORT_FIELD_MAP: Record<BookSortField, keyof PrismaBook> = {
  [BookSortField.TITLE]: 'title',
  [BookSortField.YEAR]: 'publishedYear',
  [BookSortField.RATING]: 'rating',
};

function toDomain(row: PrismaBook): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    genres: row.genres.split(',').filter(Boolean),
    publishedYear: row.publishedYear,
    rating: row.rating,
    pageCount: row.pageCount,
    coverColor: row.coverColor,
    inStock: row.inStock,
    isFavorite: row.isFavorite,
    description: row.description,
  };
}

function buildWhere(filter: BookFilter): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};

  if (filter.query) {
    where.OR = [
      { title: { contains: filter.query } },
      { author: { contains: filter.query } },
    ];
  }

  if (filter.genres && filter.genres.length > 0) {
    where.AND = filter.genres.map((genre) => ({ genres: { contains: genre } }));
  }

  if (filter.minRating !== undefined || filter.maxRating !== undefined) {
    where.rating = {
      ...(filter.minRating !== undefined ? { gte: filter.minRating } : {}),
      ...(filter.maxRating !== undefined ? { lte: filter.maxRating } : {}),
    };
  }

  if (filter.yearFrom !== undefined || filter.yearTo !== undefined) {
    where.publishedYear = {
      ...(filter.yearFrom !== undefined ? { gte: filter.yearFrom } : {}),
      ...(filter.yearTo !== undefined ? { lte: filter.yearTo } : {}),
    };
  }

  return where;
}

/**
 * Thin Prisma boundary: every method here maps to (roughly) one query and
 * returns plain domain objects. BooksService never imports `Prisma.*`
 * types, which is what lets its unit tests mock this class with plain
 * arrays/numbers instead of a Prisma client.
 */
@Injectable()
export class BooksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(filter: BookFilter, sort: BookSort, skip: number, take: number): Promise<Book[]> {
    const rows = await this.prisma.book.findMany({
      where: buildWhere(filter),
      orderBy: { [SORT_FIELD_MAP[sort.field]]: sort.direction },
      skip,
      take,
    });
    return rows.map(toDomain);
  }

  async count(filter: BookFilter): Promise<number> {
    return this.prisma.book.count({ where: buildWhere(filter) });
  }

  async findById(id: string): Promise<Book | null> {
    const row = await this.prisma.book.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async create(input: CreateBookInput): Promise<Book> {
    const row = await this.prisma.book.create({
      data: { ...input, genres: input.genres.join(',') },
    });
    return toDomain(row);
  }

  async setFavorite(id: string, isFavorite: boolean): Promise<Book> {
    const row = await this.prisma.book.update({ where: { id }, data: { isFavorite } });
    return toDomain(row);
  }
}
