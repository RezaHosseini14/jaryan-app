import { DEFAULT_LIMIT } from '../constants';

export interface IPaginationParams {
  readonly page: number;
  readonly limit: number;
}

export interface IPaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly totalItems: number;
  readonly totalPages: number;
}

export function calculateSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}

export function calculateTotalPages(totalItems: number, limit: number): number {
  return Math.ceil(totalItems / limit) || 0;
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  totalItems: number,
): IPaginationMeta {
  return {
    page,
    limit,
    totalItems,
    totalPages: calculateTotalPages(totalItems, limit),
  };
}

export function normalizePagination(
  page?: number,
  limit?: number,
): IPaginationParams {
  return {
    page: page && page > 0 ? page : 1,
    limit: limit && limit > 0 ? limit : DEFAULT_LIMIT,
  };
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export {
  decryptJson,
  decryptPayload,
  encryptJson,
  encryptPayload,
  isEncryptedEnvelope,
  isEncryptionEnabledFlag,
  ENCRYPTION_HEADER,
} from './encryption';

export {
  getMaxUploadSizeBytesForMediaType,
  getMaxUploadSizeBytesForMimeType,
  isAllowedEventMediaMimeType,
  normalizeMediaFilename,
  resolveMediaTypeFromMime,
  resolveMimeTypeFromUpload,
} from './media';

export {
  asSystemRoleName,
  isSuperAdminRole,
  isSystemRole,
  normalizeRoleName,
} from './roles';
