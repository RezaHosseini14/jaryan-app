import { PERMISSIONS } from '../constants';

import type { AppActions, AppSubjects } from './types';

export interface IPermissionRule {
  readonly action: AppActions;
  readonly subject: AppSubjects;
}

export const PERMISSION_RULES: Record<string, ReadonlyArray<IPermissionRule>> = {
  [PERMISSIONS.EVENTS_READ]: [{ action: 'read', subject: 'Event' }],
  [PERMISSIONS.EVENTS_CREATE]: [{ action: 'create', subject: 'Event' }],
  [PERMISSIONS.EVENTS_UPDATE]: [{ action: 'update', subject: 'Event' }],
  [PERMISSIONS.EVENTS_DELETE]: [{ action: 'delete', subject: 'Event' }],
  [PERMISSIONS.EVENTS_PUBLISH]: [{ action: 'publish', subject: 'Event' }],
  [PERMISSIONS.INVENTORY_READ]: [
    { action: 'read', subject: 'Asset' },
    { action: 'read', subject: 'AssetCategory' },
    { action: 'read', subject: 'Warehouse' },
  ],
  [PERMISSIONS.INVENTORY_CREATE]: [
    { action: 'create', subject: 'Asset' },
    { action: 'create', subject: 'AssetCategory' },
    { action: 'create', subject: 'Warehouse' },
  ],
  [PERMISSIONS.INVENTORY_UPDATE]: [
    { action: 'update', subject: 'Asset' },
    { action: 'update', subject: 'AssetCategory' },
    { action: 'update', subject: 'Warehouse' },
  ],
  [PERMISSIONS.INVENTORY_DELETE]: [
    { action: 'delete', subject: 'Asset' },
    { action: 'delete', subject: 'AssetCategory' },
    { action: 'delete', subject: 'Warehouse' },
  ],
  [PERMISSIONS.INVENTORY_MANAGE]: [{ action: 'manage', subject: 'Asset' }],
  [PERMISSIONS.INVENTORY_EXPORT]: [{ action: 'export', subject: 'Asset' }],
  [PERMISSIONS.ACCOUNTING_VIEW]: [{ action: 'view', subject: 'Accounting' }],
  [PERMISSIONS.ACCOUNTING_CREATE]: [{ action: 'create', subject: 'Accounting' }],
  [PERMISSIONS.ACCOUNTING_EDIT]: [{ action: 'update', subject: 'Accounting' }],
  [PERMISSIONS.ACCOUNTING_DELETE]: [{ action: 'delete', subject: 'Accounting' }],
  [PERMISSIONS.ACCOUNTING_APPROVE]: [{ action: 'approve', subject: 'Accounting' }],
  [PERMISSIONS.ACCOUNTING_EXPORT]: [{ action: 'export', subject: 'Accounting' }],
  [PERMISSIONS.MEDIA_UPLOAD]: [{ action: 'upload', subject: 'Media' }],
  [PERMISSIONS.MEDIA_DELETE]: [{ action: 'delete', subject: 'Media' }],
  [PERMISSIONS.USERS_READ]: [{ action: 'read', subject: 'User' }],
  [PERMISSIONS.USERS_CREATE]: [{ action: 'create', subject: 'User' }],
  [PERMISSIONS.USERS_UPDATE]: [{ action: 'update', subject: 'User' }],
  [PERMISSIONS.USERS_DELETE]: [{ action: 'delete', subject: 'User' }],
  [PERMISSIONS.USERS_MANAGE_ROLES]: [{ action: 'manageRoles', subject: 'User' }],
  [PERMISSIONS.SETTINGS_READ]: [{ action: 'read', subject: 'Settings' }],
  [PERMISSIONS.SETTINGS_UPDATE]: [{ action: 'update', subject: 'Settings' }],
  [PERMISSIONS.AUDIT_READ]: [{ action: 'read', subject: 'AuditLog' }],
};
