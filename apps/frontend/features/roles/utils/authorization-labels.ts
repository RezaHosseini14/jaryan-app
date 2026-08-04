import type { IPermission } from '@jaryan/shared';

type TranslateFn = (key: string, fallback?: string) => string;

export function getRoleLabel(t: TranslateFn, roleName: string): string {
  return t(`roles.${roleName}`, roleName);
}

export function getRoleDescription(
  t: TranslateFn,
  roleName: string,
  fallbackDescription: string,
): string {
  return t(`roleDescriptions.${roleName}`, fallbackDescription);
}

export function getPermissionLabel(t: TranslateFn, permissionName: string): string {
  return t(`permissions.${permissionName}`, permissionName);
}

export function getPermissionGroupLabel(t: TranslateFn, groupKey: string): string {
  return t(`permissionGroups.${groupKey}`, groupKey);
}

export function getPermissionSearchText(
  t: TranslateFn,
  permission: IPermission,
): string {
  return [
    permission.name,
    getPermissionLabel(t, permission.name),
    permission.description,
  ]
    .join(' ')
    .toLowerCase();
}
