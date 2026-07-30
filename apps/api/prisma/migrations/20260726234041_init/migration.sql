-- CreateTable
CREATE TABLE "Book" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "genres" TEXT NOT NULL,
    "publishedYear" INTEGER NOT NULL,
    "rating" REAL NOT NULL,
    "pageCount" INTEGER NOT NULL,
    "coverColor" TEXT NOT NULL,
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "Book_publishedYear_idx" ON "Book"("publishedYear");

-- CreateIndex
CREATE INDEX "Book_rating_idx" ON "Book"("rating");
