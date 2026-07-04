import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import {
  OWNERSHIP_KEY,
  type IOwnershipConfig,
} from '../constants/ownership-metadata';
import type { IAuthenticatedUser } from '../types/auth.types';

const ADMIN_ROLES = new Set(['SUPER_ADMIN', 'ADMIN']);

@Injectable()
export class OwnershipGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const ownershipConfig = this.reflector.getAllAndOverride<IOwnershipConfig | undefined>(
      OWNERSHIP_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!ownershipConfig) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<{ user: IAuthenticatedUser; params: Record<string, string> }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Access denied');
    }

    if (ownershipConfig.allowAdmins !== false && ADMIN_ROLES.has(user.role)) {
      return true;
    }

    const resourceOwnerId = request.params[ownershipConfig.paramName];

    if (!resourceOwnerId || resourceOwnerId !== user.id) {
      throw new ForbiddenException('You can only access your own resources');
    }

    return true;
  }
}
