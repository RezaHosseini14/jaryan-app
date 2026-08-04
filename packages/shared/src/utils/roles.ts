import { ROLE_NAME_VALUES, ROLE_NAMES } from '../constants';

import type { TRoleName } from '../types/role';

export function isSystemRole(name: string): boolean {
  return (ROLE_NAME_VALUES as ReadonlyArray<string>).includes(name);
}

export function isSuperAdminRole(name: string): boolean {
  return name === ROLE_NAMES.SUPER_ADMIN;
}

export function normalizeRoleName(name: string): string {
  return name.trim().toUpperCase().replace(/[\s-]+/g, '_');
}

export function asSystemRoleName(name: string): TRoleName | null {
  if (isSystemRole(name)) {
    return name as TRoleName;
  }

  return null;
}
