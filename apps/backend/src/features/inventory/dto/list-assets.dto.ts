import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

import {
  ASSET_SORT_FIELD_VALUES,
  ASSET_STATUS_VALUES,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  MAX_PAGE_LIMIT,
  SORT_ORDER_VALUES,
} from '@jaryan/shared';

export class ListAssetsDto {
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
  @IsIn(ASSET_STATUS_VALUES)
  status?: (typeof ASSET_STATUS_VALUES)[number];

  @IsOptional()
  @IsUUID()
  warehouseId?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsUUID()
  responsibleUserId?: string;

  @IsOptional()
  @IsIn(ASSET_SORT_FIELD_VALUES)
  sortBy?: (typeof ASSET_SORT_FIELD_VALUES)[number];

  @IsOptional()
  @IsIn(SORT_ORDER_VALUES)
  order?: (typeof SORT_ORDER_VALUES)[number];
}
