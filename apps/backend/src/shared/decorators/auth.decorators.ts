import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';

import type { IAuthenticatedUser } from '../types/auth.types';

export const PERMISSIONS_KEY = 'permissions';

export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): IAuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<{ user: IAuthenticatedUser }>();
    return request.user;
  },
);
