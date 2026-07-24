import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

import {
  ASSET_CATEGORY_SORT_FIELD_VALUES,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  MAX_PAGE_LIMIT,
  SORT_ORDER_VALUES,
} from '@jaryan/shared';

export class ListAssetCategoriesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = DEFAULT_PAGE;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_LIMIT)
  limit: number = DEFAULT_LIMIT;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(ASSET_CATEGORY_SORT_FIELD_VALUES)
  sortBy?: (typeof ASSET_CATEGORY_SORT_FIELD_VALUES)[number];

  @IsOptional()
  @IsIn(SORT_ORDER_VALUES)
  order?: (typeof SORT_ORDER_VALUES)[number];
}
