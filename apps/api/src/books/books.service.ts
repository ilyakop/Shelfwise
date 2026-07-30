import { Injectable, NotFoundException } from '@nestjs/common';
import { BooksRepository } from './books.repository';
import { CreateBookDto } from './dto/create-book.dto';
import { SearchBooksDto } from './dto/search-books.dto';
import { Book, BookSortField, PaginatedBooks, SortDirection } from './entities/book.entity';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

@Injectable()
export class BooksService {
  constructor(private readonly booksRepository: BooksRepository) {}

  async search(dto: SearchBooksDto): Promise<PaginatedBooks> {
    const limit = Math.min(Math.max(dto.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
    const requestedPage = Math.max(dto.page ?? 1, 1);

    const filter = {
      query: dto.query,
      genres: dto.genres,
      minRating: dto.minRating,
      maxRating: dto.maxRating,
      yearFrom: dto.yearFrom,
      yearTo: dto.yearTo,
    };
    const sort = {
      field: dto.sortBy ?? BookSortField.TITLE,
      direction: dto.sortDir ?? SortDirection.ASC,
    };

    const total = await this.booksRepository.count(filter);

    if (total === 0) {
      return { items: [], total: 0, page: 1, limit, totalPages: 1 };
    }

    // An out-of-range page (e.g. requested after filters shrank the result
    // set) clamps to the last valid page instead of returning an empty list.
    const totalPages = Math.ceil(total / limit);
    const page = Math.min(requestedPage, totalPages);
    const skip = (page - 1) * limit;

    const items = await this.booksRepository.findMany(filter, sort, skip, limit);

    return { items, total, page, limit, totalPages };
  }

  async create(dto: CreateBookDto): Promise<Book> {
    return this.booksRepository.create(dto);
  }

  async toggleFavorite(id: string): Promise<Book> {
    const book = await this.booksRepository.findById(id);
    if (!book) {
      throw new NotFoundException(`Book "${id}" not found`);
    }
    return this.booksRepository.setFavorite(id, !book.isFavorite);
  }
}
