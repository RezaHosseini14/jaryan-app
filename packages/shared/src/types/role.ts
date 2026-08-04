export type TRoleName =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'ACCOUNTANT'
  | 'EVENT_MANAGER'
  | 'INVENTORY_MANAGER'
  | 'USER';

export interface IRole {
  readonly id: string;
  readonly name: string;
  readonly description: string;
}

export interface IPermission {
  readonly id: string;
  readonly name: string;
  readonly description: string;
}

export interface IRoleDetail {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly isSystem: boolean;
  readonly permissions: ReadonlyArray<IPermission>;
  readonly userCount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ICreateRoleInput {
  readonly name: string;
  readonly description: string;
  readonly permissionIds: ReadonlyArray<string>;
}

export interface IUpdateRoleInput {
  readonly description?: string;
  readonly permissionIds?: ReadonlyArray<string>;
}
