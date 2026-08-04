import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { AccessTokenRevocationService } from './access-token-revocation.service';
import type { IAuthenticatedUser, IJwtPayload } from '@/shared/types/auth.types';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly accessTokenRevocationService: AccessTokenRevocationService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret'),
    });
  }

  validate(payload: IJwtPayload): IAuthenticatedUser {
    if (
      !payload.sub ||
      !payload.email ||
      !payload.firstName ||
      !payload.lastName ||
      !payload.role ||
      !payload.roleId ||
      !Array.isArray(payload.permissions)
    ) {
      throw new UnauthorizedException('Invalid access token');
    }

    if (
      this.accessTokenRevocationService.isUserSessionRevoked(payload.sub, payload.iat)
    ) {
      throw new UnauthorizedException('Session revoked');
    }

    return {
      id: payload.sub,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      role: payload.role,
      roleId: payload.roleId,
      permissions: payload.permissions,
    };
  }
}
