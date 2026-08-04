import { AbilityBuilder, createMongoAbility } from '@casl/ability';

import { PERMISSIONS, ROLE_NAMES } from '../constants';

import { PERMISSION_RULES } from './permission-rules';

import type { AppAbility, IAbilityUser } from './types';

const ADMIN_ROLES = new Set<string>([ROLE_NAMES.SUPER_ADMIN, ROLE_NAMES.ADMIN]);

export function isAdminRole(role: string): boolean {
  return ADMIN_ROLES.has(role);
}

export function createAppAbility(user: IAbilityUser): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  const hasUserUpdatePermission = user.permissions.includes(PERMISSIONS.USERS_UPDATE);

  for (const permission of user.permissions) {
    const rules = PERMISSION_RULES[permission];

    if (!rules) {
      continue;
    }

    for (const rule of rules) {
      can(rule.action, rule.subject);
    }
  }

  if (!hasUserUpdatePermission) {
    if (isAdminRole(user.role)) {
      can('update', 'User');
    } else {
      can('update', 'User', { id: user.id });
    }
  }

  return build();
}
