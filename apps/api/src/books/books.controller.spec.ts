import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

describe('BooksController (validation)', () => {
  let app: INestApplication;
  const booksService = { search: jest.fn(), create: jest.fn(), toggleFavorite: jest.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [{ provide: BooksService, useValue: booksService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a genre outside the known genre list with a 400', async () => {
    const response = await request(app.getHttpServer()).get('/books').query({ genres: 'NotARealGenre' });

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.arrayContaining([expect.stringContaining('genres')]));
    expect(booksService.search).not.toHaveBeenCalled();
  });

  it('rejects a rating above the valid 0-5 range with a 400', async () => {
    const response = await request(app.getHttpServer()).get('/books').query({ minRating: '9' });

    expect(response.status).toBe(400);
    expect(booksService.search).not.toHaveBeenCalled();
  });

  it('accepts a valid query and forwards it to the service', async () => {
    booksService.search.mockResolvedValue({ items: [], total: 0, page: 1, limit: 20, totalPages: 1 });

    const response = await request(app.getHttpServer())
      .get('/books')
      .query({ query: 'dune', genres: 'Science Fiction', minRating: '3' });

    expect(response.status).toBe(200);
    expect(booksService.search).toHaveBeenCalledWith(
      expect.objectContaining({ query: 'dune', genres: ['Science Fiction'], minRating: 3 }),
    );
  });
});
