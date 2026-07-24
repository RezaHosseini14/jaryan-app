import { Transform } from 'class-transformer';
import {
  IsIn,
  IsISO8601,
  IsNumberString,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ASSET_STATUS_VALUES } from '@jaryan/shared';

function normalizeOptionalText(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export class CreateAssetDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @IsUUID()
  categoryId!: string;

  @IsOptional()
  @IsIn(ASSET_STATUS_VALUES)
  status?: (typeof ASSET_STATUS_VALUES)[number];

  @IsUUID()
  warehouseId!: string;

  @IsOptional()
  @IsUUID()
  responsibleUserId?: string | null;

  @IsOptional()
  @IsUUID()
  photoId?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => normalizeOptionalText(value))
  @IsISO8601()
  purchaseDate?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => normalizeOptionalText(value))
  @IsNumberString()
  @MaxLength(20)
  purchasePrice?: string | null;
}
