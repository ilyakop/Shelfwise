import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsHexColor,
  IsIn,
  IsInt,
  IsNumber,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { GENRE_POOL } from '../entities/book.entity';

export class CreateBookDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  title!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  author!: string;

  @ApiProperty({ enum: GENRE_POOL, isArray: true })
  @IsArray()
  @ArrayMinSize(1)
  @IsIn(GENRE_POOL, { each: true })
  genres!: string[];

  @ApiProperty({ minimum: 1000 })
  @IsInt()
  @Min(1000)
  publishedYear!: number;

  @ApiProperty({ minimum: 0, maximum: 5 })
  @IsNumber()
  @Min(0)
  @Max(5)
  rating!: number;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  pageCount!: number;

  @ApiProperty({ description: 'Hex color used for the cover placeholder' })
  @IsHexColor()
  coverColor!: string;

  @ApiProperty()
  @IsBoolean()
  inStock!: boolean;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  description!: string;
}
