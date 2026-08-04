export interface IJwtPayload {
  readonly sub: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: string;
  readonly roleId: string;
  readonly permissions: ReadonlyArray<string>;
  readonly iat?: number;
  readonly exp?: number;
}

export interface IRefreshJwtPayload {
  readonly sub: string;
  readonly role: string;
  readonly permissions: ReadonlyArray<string>;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly roleId: string;
  readonly jti: string;
  readonly type: 'refresh';
  readonly exp?: number;
  readonly iat?: number;
}

export interface IAuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: string;
  readonly roleId: string;
  readonly permissions: ReadonlyArray<string>;
}
