import type { ForcedSubject, MongoAbility } from '@casl/ability';

import type { TRoleName } from '../types/role';

export type AppActions =
  | 'read'
  | 'create'
  | 'update'
  | 'delete'
  | 'publish'
  | 'manage'
  | 'export'
  | 'upload'
  | 'approve'
  | 'view'
  | 'manageRoles';

export type AppSubjects =
  | 'Event'
  | 'Asset'
  | 'AssetCategory'
  | 'Warehouse'
  | 'User'
  | 'Media'
  | 'Accounting'
  | 'Settings'
  | 'AuditLog'
  | 'all';

export interface IUserSubject {
  readonly id: string;
}

export type UserSubject = IUserSubject & ForcedSubject<'User'>;

export type AppAbility = MongoAbility<[AppActions, AppSubjects | UserSubject]>;

export interface IAbilityUser {
  readonly id: string;
  readonly role: TRoleName | string;
  readonly permissions: ReadonlyArray<string>;
}

export interface IAbilityRequirement {
  readonly action: AppActions;
  readonly subject: AppSubjects;
  readonly field?: keyof IUserSubject;
  readonly param?: string;
}
