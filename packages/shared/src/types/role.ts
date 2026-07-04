export type TRoleName =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'ACCOUNTANT'
  | 'EVENT_MANAGER'
  | 'INVENTORY_MANAGER'
  | 'USER';

export interface IRole {
  readonly id: string;
  readonly name: TRoleName;
  readonly description: string;
}

export interface IPermission {
  readonly id: string;
  readonly name: string;
  readonly description: string;
}
