import { PERMISSIONS, ROLE_NAMES } from '../constants';

import { createAppAbility } from './create-app-ability';

import { subject } from '@casl/ability';

describe('createAppAbility', () => {
  it('grants mapped permissions from role permission strings', () => {
    const ability = createAppAbility({
      id: 'user-1',
      role: ROLE_NAMES.EVENT_MANAGER,
      permissions: [PERMISSIONS.EVENTS_READ, PERMISSIONS.EVENTS_CREATE],
    });

    expect(ability.can('read', 'Event')).toBe(true);
    expect(ability.can('create', 'Event')).toBe(true);
    expect(ability.can('delete', 'Event')).toBe(false);
  });

  it('allows admins to update any user without users.update permission', () => {
    const ability = createAppAbility({
      id: 'admin-1',
      role: ROLE_NAMES.ADMIN,
      permissions: [PERMISSIONS.USERS_READ],
    });

    expect(ability.can('update', 'User')).toBe(true);
    expect(ability.can('update', subject('User', { id: 'other-user' }))).toBe(true);
  });

  it('allows self-update for regular users without users.update permission', () => {
    const ability = createAppAbility({
      id: 'user-1',
      role: ROLE_NAMES.USER,
      permissions: [PERMISSIONS.EVENTS_READ],
    });

    expect(ability.can('update', subject('User', { id: 'user-1' }))).toBe(true);
    expect(ability.can('update', subject('User', { id: 'other-user' }))).toBe(false);
  });

  it('allows users.update permission to update any user', () => {
    const ability = createAppAbility({
      id: 'staff-1',
      role: ROLE_NAMES.USER,
      permissions: [PERMISSIONS.USERS_UPDATE],
    });

    expect(ability.can('update', subject('User', { id: 'other-user' }))).toBe(true);
  });

  it('grants manageRoles only with users.manage-roles permission', () => {
    const ability = createAppAbility({
      id: 'admin-1',
      role: ROLE_NAMES.ADMIN,
      permissions: [PERMISSIONS.USERS_MANAGE_ROLES],
    });

    expect(ability.can('manageRoles', 'User')).toBe(true);
    expect(ability.can('manageRoles', 'User')).toBe(true);
  });

  it('denies manageRoles without permission', () => {
    const ability = createAppAbility({
      id: 'user-1',
      role: ROLE_NAMES.USER,
      permissions: [PERMISSIONS.USERS_READ],
    });

    expect(ability.can('manageRoles', 'User')).toBe(false);
  });
});
