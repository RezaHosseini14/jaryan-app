import type { TRoleName } from './role';

export interface IUserRoleSummary {
  readonly id: string;
  readonly name: TRoleName;
}

export interface IUser {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly roleId: string;
  readonly role: IUserRoleSummary;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IUserProfile {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: {
    readonly id: string;
    readonly name: string;
    readonly permissions: ReadonlyArray<string>;
  };
}

export type UserSortField =
  | 'createdAt'
  | 'updatedAt'
  | 'email'
  | 'firstName'
  | 'lastName';

export interface IUserListQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly roleId?: string;
  readonly isActive?: boolean;
  readonly sortBy?: UserSortField;
  readonly order?: 'asc' | 'desc';
}

export interface ICreateUserInput {
  readonly email: string;
  readonly password: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly roleId: string;
  readonly isActive?: boolean;
}

export interface IUpdateUserInput {
  readonly email?: string;
  readonly password?: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly roleId?: string;
  readonly isActive?: boolean;
}
