import { NotFoundException } from '@nestjs/common';
import { BooksRepository } from './books.repository';
import { BooksService } from './books.service';
import { Book, BookSortField, SortDirection } from './entities/book.entity';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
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
    ...overrides,
  };
}

describe('BooksService', () => {
  let service: BooksService;
  let repository: jest.Mocked<BooksRepository>;

  beforeEach(() => {
    repository = {
      findMany: jest.fn(),
      count: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      setFavorite: jest.fn(),
    } as unknown as jest.Mocked<BooksRepository>;
    service = new BooksService(repository);
  });

  describe('search', () => {
    it('computes pagination fields from total and limit', async () => {
      repository.count.mockResolvedValue(45);
      repository.findMany.mockResolvedValue([makeBook()]);

      const result = await service.search({ page: 2, limit: 20 });

      expect(repository.findMany).toHaveBeenCalledWith(
        expect.any(Object),
        { field: BookSortField.TITLE, direction: SortDirection.ASC },
        20, // skip = (page 2 - 1) * limit 20
        20,
      );
      expect(result).toMatchObject({ total: 45, page: 2, limit: 20, totalPages: 3 });
    });

    it('passes query, genres, and rating range through to the repository filter', async () => {
      repository.count.mockResolvedValue(1);
      repository.findMany.mockResolvedValue([makeBook()]);

      await service.search({
        query: 'dune',
        genres: ['Science Fiction', 'Fantasy'],
        minRating: 3,
        maxRating: 5,
        sortBy: BookSortField.RATING,
        sortDir: SortDirection.DESC,
      });

      expect(repository.findMany).toHaveBeenCalledWith(
        {
          query: 'dune',
          genres: ['Science Fiction', 'Fantasy'],
          minRating: 3,
          maxRating: 5,
          yearFrom: undefined,
          yearTo: undefined,
        },
        { field: BookSortField.RATING, direction: SortDirection.DESC },
        0,
        20,
      );
    });

    it('clamps an out-of-range page down to the last valid page', async () => {
      repository.count.mockResolvedValue(5);
      repository.findMany.mockResolvedValue([makeBook()]);

      const result = await service.search({ page: 99, limit: 10 });

      // 5 items at 10/page => 1 total page, so page 99 clamps to 1.
      expect(result.page).toBe(1);
      expect(repository.findMany).toHaveBeenCalledWith(expect.any(Object), expect.any(Object), 0, 10);
    });

    it('short-circuits to an empty page without querying findMany when there are no matches', async () => {
      repository.count.mockResolvedValue(0);

      const result = await service.search({ query: 'no such book' });

      expect(result).toEqual({ items: [], total: 0, page: 1, limit: 20, totalPages: 1 });
      expect(repository.findMany).not.toHaveBeenCalled();
    });

    it('caps an oversized limit at the maximum page size', async () => {
      repository.count.mockResolvedValue(500);
      repository.findMany.mockResolvedValue([]);

      await service.search({ limit: 9999 });

      expect(repository.findMany).toHaveBeenCalledWith(expect.any(Object), expect.any(Object), 0, 100);
    });
  });

  describe('toggleFavorite', () => {
    it('flips isFavorite from false to true', async () => {
      repository.findById.mockResolvedValue(makeBook({ isFavorite: false }));
      repository.setFavorite.mockResolvedValue(makeBook({ isFavorite: true }));

      const result = await service.toggleFavorite('book-1');

      expect(repository.setFavorite).toHaveBeenCalledWith('book-1', true);
      expect(result.isFavorite).toBe(true);
    });

    it('throws NotFoundException for an unknown id', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.toggleFavorite('missing')).rejects.toThrow(NotFoundException);
      expect(repository.setFavorite).not.toHaveBeenCalled();
    });
  });
});
