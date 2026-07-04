import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

import {
  CONTENT_STATUS_VALUES,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  EVENT_SORT_FIELD_VALUES,
  MAX_PAGE_LIMIT,
  SORT_ORDER_VALUES,
} from '@jaryan/shared';

export class ListEventsDto {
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
  @IsIn(CONTENT_STATUS_VALUES)
  status?: (typeof CONTENT_STATUS_VALUES)[number];

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

  @IsOptional()
  @IsIn(EVENT_SORT_FIELD_VALUES)
  sortBy?: (typeof EVENT_SORT_FIELD_VALUES)[number];

  @IsOptional()
  @IsIn(SORT_ORDER_VALUES)
  order?: (typeof SORT_ORDER_VALUES)[number];
}
