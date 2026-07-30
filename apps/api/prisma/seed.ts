import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const GENRE_POOL = [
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

const COVER_COLORS = [
  '#1E3A5F',
  '#8B2635',
  '#2D5A3D',
  '#5C4B8A',
  '#B8860B',
  '#4A4A4A',
  '#C1440E',
  '#0F6B6C',
] as const;

function randomGenres(): string[] {
  const count = faker.number.int({ min: 1, max: 3 });
  return faker.helpers.arrayElements(GENRE_POOL, count);
}

function buildBook() {
  const rating = Number(faker.number.float({ min: 2.5, max: 5, fractionDigits: 1 }).toFixed(1));

  return {
    title: faker.book.title(),
    author: faker.book.author(),
    genres: randomGenres().join(','),
    publishedYear: faker.number.int({ min: 1950, max: 2025 }),
    rating,
    pageCount: faker.number.int({ min: 96, max: 900 }),
    coverColor: faker.helpers.arrayElement(COVER_COLORS),
    inStock: faker.datatype.boolean({ probability: 0.75 }),
    description: faker.lorem.paragraphs({ min: 2, max: 3 }, '\n\n'),
  };
}

async function main(): Promise<void> {
  const existing = await prisma.book.count();
  if (existing > 0) {
    console.log(`Seed skipped: ${existing} books already present.`);
    return;
  }

  const books = Array.from({ length: 150 }, buildBook);
  await prisma.book.createMany({ data: books });
  console.log(`Seeded ${books.length} books.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
