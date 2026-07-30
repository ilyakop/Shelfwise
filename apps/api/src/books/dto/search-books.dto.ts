import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { BookSortField, GENRE_POOL, SortDirection } from '../entities/book.entity';

/** Splits a comma-separated query param ("Fantasy,Horror") into a string[]. */
function toArray({ value }: { value: unknown }): unknown {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.length > 0) return value.split(',');
  return value;
}

export class SearchBooksDto {
  @ApiPropertyOptional({ description: 'Matches against title and author' })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional({ enum: GENRE_POOL, isArray: true })
  @IsOptional()
  @Transform(toArray)
  @IsArray()
  @IsIn(GENRE_POOL, { each: true })
  genres?: string[];

  @ApiPropertyOptional({ minimum: 0, maximum: 5 })
  @IsOptional()
  @Transform(({ value }: { value: string }) => Number(value))
  @Min(0)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 5 })
  @IsOptional()
  @Transform(({ value }: { value: string }) => Number(value))
  @Min(0)
  @Max(5)
  maxRating?: number;

  @ApiPropertyOptional({ description: 'Earliest publication year to include' })
  @IsOptional()
  @Transform(({ value }: { value: string }) => Number(value))
  @IsInt()
  @Min(1000)
  yearFrom?: number;

  @ApiPropertyOptional({ description: 'Latest publication year to include' })
  @IsOptional()
  @Transform(({ value }: { value: string }) => Number(value))
  @IsInt()
  yearTo?: number;

  @ApiPropertyOptional({ enum: BookSortField, default: BookSortField.TITLE })
  @IsOptional()
  @IsIn(Object.values(BookSortField))
  sortBy?: BookSortField;

  @ApiPropertyOptional({ enum: SortDirection, default: SortDirection.ASC })
  @IsOptional()
  @IsIn(Object.values(SortDirection))
  sortDir?: SortDirection;

  @ApiPropertyOptional({ minimum: 1, default: 1 })
  @IsOptional()
  @Transform(({ value }: { value: string }) => Number(value))
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @Transform(({ value }: { value: string }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
