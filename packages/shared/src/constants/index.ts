export const ROLE_NAMES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  ACCOUNTANT: 'ACCOUNTANT',
  EVENT_MANAGER: 'EVENT_MANAGER',
  INVENTORY_MANAGER: 'INVENTORY_MANAGER',
  USER: 'USER',
} as const;

export const ROLE_NAME_VALUES = Object.values(ROLE_NAMES);

export const USER_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  EMAIL: 'email',
  FIRST_NAME: 'firstName',
  LAST_NAME: 'lastName',
} as const;

export const USER_SORT_FIELD_VALUES = Object.values(USER_SORT_FIELDS);

export const MIN_PASSWORD_LENGTH = 8;

export const PERMISSIONS = {
  EVENTS_READ: 'events.read',
  EVENTS_CREATE: 'events.create',
  EVENTS_UPDATE: 'events.update',
  EVENTS_DELETE: 'events.delete',
  EVENTS_PUBLISH: 'events.publish',
  INVENTORY_READ: 'inventory.read',
  INVENTORY_CREATE: 'inventory.create',
  INVENTORY_UPDATE: 'inventory.update',
  INVENTORY_DELETE: 'inventory.delete',
  INVENTORY_MANAGE: 'inventory.manage',
  INVENTORY_EXPORT: 'inventory.export',
  ACCOUNTING_VIEW: 'accounting.view',
  ACCOUNTING_CREATE: 'accounting.create',
  ACCOUNTING_EDIT: 'accounting.edit',
  ACCOUNTING_DELETE: 'accounting.delete',
  ACCOUNTING_APPROVE: 'accounting.approve',
  ACCOUNTING_EXPORT: 'accounting.export',
  MEDIA_UPLOAD: 'media.upload',
  MEDIA_DELETE: 'media.delete',
  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  USERS_MANAGE_ROLES: 'users.manage-roles',
  SETTINGS_READ: 'settings.read',
  SETTINGS_UPDATE: 'settings.update',
  AUDIT_READ: 'audit.read',
} as const;

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

export const REFRESH_TOKEN_COOKIE = 'jaryan_refresh_token';

export const CONTENT_STATUSES = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
} as const;

export const CONTENT_STATUS_VALUES = Object.values(CONTENT_STATUSES);

export const EVENT_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  START_DATE: 'startDate',
  TITLE: 'title',
} as const;

export const EVENT_SORT_FIELD_VALUES = Object.values(EVENT_SORT_FIELDS);

export const MEDIA_TYPES = {
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  DOCUMENT: 'document',
} as const;

export const MEDIA_TYPE_VALUES = Object.values(MEDIA_TYPES);

export const MAX_IMAGE_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;

export const MAX_VIDEO_UPLOAD_SIZE_BYTES = 100 * 1024 * 1024;

export const MAX_AUDIO_UPLOAD_SIZE_BYTES = 50 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

export const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp4',
  'audio/wav',
  'audio/ogg',
  'audio/webm',
] as const;

export const ENCRYPTION_ALGORITHM = 'AES-GCM';

export const ENCRYPTION_VERSION = 1;

export const ENCRYPTION_IV_BYTES = 12;

export const ENCRYPTION_AUTH_TAG_BYTES = 16;

export const ENCRYPTION_KEY_BYTES = 32;

export const ENCRYPTION_HEADER = 'X-Jaryan-Encrypted';

export const ASSET_STATUSES = {
  AVAILABLE: 'available',
  BORROWED: 'borrowed',
  DAMAGED: 'damaged',
  LOST: 'lost',
  ARCHIVED: 'archived',
} as const;

export const ASSET_STATUS_VALUES = Object.values(ASSET_STATUSES);

export const ASSET_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  NAME: 'name',
  CODE: 'code',
  STATUS: 'status',
  PURCHASE_DATE: 'purchaseDate',
} as const;

export const ASSET_SORT_FIELD_VALUES = Object.values(ASSET_SORT_FIELDS);

export const ASSET_CATEGORY_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  NAME: 'name',
} as const;

export const ASSET_CATEGORY_SORT_FIELD_VALUES = Object.values(ASSET_CATEGORY_SORT_FIELDS);

export const WAREHOUSE_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  NAME: 'name',
  CODE: 'code',
} as const;

export const WAREHOUSE_SORT_FIELD_VALUES = Object.values(WAREHOUSE_SORT_FIELDS);

export const MAX_ASSET_PURCHASE_PRICE = 999_999_999;

export const MAX_MEDIA_UPLOAD_FILE_COUNT = 10;

export const MAX_MEDIA_UPLOAD_SIZE_BYTES = MAX_VIDEO_UPLOAD_SIZE_BYTES;

export const SORT_ORDERS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const SORT_ORDER_VALUES = Object.values(SORT_ORDERS);
