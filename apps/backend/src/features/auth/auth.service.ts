import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { v4 as uuidv4 } from 'uuid';

import { REFRESH_TOKEN_COOKIE } from '@jaryan/shared';

import type { ILoginResponse, IUserProfile } from '@jaryan/shared';

import { AuditLogsService } from '@/features/audit-logs/audit-logs.service';
import { RedisService } from '@/shared/redis/redis.service';
import type { IJwtPayload, IRefreshJwtPayload } from '@/shared/types/auth.types';

import { AuthRepository } from './auth.repository';
import type { LoginDto } from './dto/login.dto';
import { RefreshTokenRevocationService } from './refresh-token-revocation.service';

interface ILoginResult extends ILoginResponse {
  readonly refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly refreshExpiresInDays: number;

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly auditLogsService: AuditLogsService,
    private readonly refreshTokenRevocationService: RefreshTokenRevocationService,
  ) {
    this.refreshExpiresInDays = 7;
  }

  async login(dto: LoginDto, ipAddress: string): Promise<ILoginResult> {
    await this.checkRateLimit(ipAddress);

    const user = await this.authRepository.findUserByEmail(dto.email);

    if (!user || !user.isActive) {
      await this.incrementRateLimit(ipAddress);
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, dto.password);

    if (!isPasswordValid) {
      await this.incrementRateLimit(ipAddress);
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.clearRateLimit(ipAddress);

    const permissions = user.role.permissions.map((rp) => rp.permission.name);
    const profile = this.mapUserProfile(user, permissions);
    const accessToken = this.generateAccessToken(profile);
    const refreshToken = this.generateRefreshToken(profile);

    void this.auditLogsService.create({
      action: 'auth.login',
      entityType: 'User',
      entityId: user.id,
      userId: user.id,
      ipAddress,
      changes: {
        email: user.email,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: profile,
    };
  }

  async refresh(refreshToken: string): Promise<ILoginResult> {
    if (!refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!this.isJwtRefreshToken(refreshToken)) {
      return this.refreshLegacyDbToken(refreshToken);
    }

    let payload: IRefreshJwtPayload;

    try {
      payload = this.jwtService.verify<IRefreshJwtPayload>(refreshToken, {
        secret: this.getRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (this.refreshTokenRevocationService.isRevoked(payload.jti)) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const profile = this.mapProfileFromRefreshPayload(payload);
    const accessToken = this.generateAccessToken(profile);
    const newRefreshToken = this.generateRefreshToken(profile);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: profile,
    };
  }

  async logout(
    refreshToken: string | undefined,
    userId: string,
    ipAddress: string,
  ): Promise<void> {
    if (refreshToken) {
      this.revokeRefreshToken(refreshToken);
    }

    void this.auditLogsService.create({
      action: 'auth.logout',
      entityType: 'User',
      entityId: userId,
      userId,
      ipAddress,
    });
  }

  getProfileFromAuthUser(user: {
    readonly id: string;
    readonly email: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly role: string;
    readonly roleId: string;
    readonly permissions: ReadonlyArray<string>;
  }): IUserProfile {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: {
        id: user.roleId,
        name: user.role,
        permissions: [...user.permissions],
      },
    };
  }

  async getProfile(userId: string): Promise<IUserProfile> {
    const user = await this.authRepository.findUserById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const permissions = user.role.permissions.map((rp) => rp.permission.name);
    return this.mapUserProfile(user, permissions);
  }

  getRefreshTokenCookieName(): string {
    return REFRESH_TOKEN_COOKIE;
  }

  getRefreshTokenMaxAge(): number {
    return this.refreshExpiresInDays * 24 * 60 * 60 * 1000;
  }

  isCookieSecure(): boolean {
    return this.configService.get<boolean>('app.cookieSecure', false);
  }

  private async refreshLegacyDbToken(refreshToken: string): Promise<ILoginResult> {
    const storedToken = await this.authRepository.findRefreshTokenWithUser(refreshToken);

    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = storedToken.user;

    if (!user.isActive || user.deletedAt) {
      throw new UnauthorizedException('User not found');
    }

    const newRefreshToken = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.refreshExpiresInDays);

    await this.authRepository.rotateRefreshToken(
      refreshToken,
      user.id,
      newRefreshToken,
      expiresAt,
    );

    const permissions = user.role.permissions.map((rp) => rp.permission.name);
    const profile = this.mapUserProfile(user, permissions);
    const accessToken = this.generateAccessToken(profile);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: profile,
    };
  }

  private revokeRefreshToken(refreshToken: string): void {
    if (this.isJwtRefreshToken(refreshToken)) {
      const payload = this.decodeRefreshToken(refreshToken);

      if (payload?.jti) {
        const expiresAtMs = payload.exp ? payload.exp * 1000 : Date.now() + this.getRefreshTokenMaxAge();
        this.refreshTokenRevocationService.revoke(payload.jti, expiresAtMs);
      }

      return;
    }

    void this.authRepository.revokeRefreshToken(refreshToken);
    void this.blacklistToken(refreshToken);
  }

  private generateAccessToken(profile: IUserProfile): string {
    const payload: IJwtPayload = {
      sub: profile.id,
      email: profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      role: profile.role.name,
      roleId: profile.role.id,
      permissions: profile.role.permissions,
    };

    return this.jwtService.sign(payload);
  }

  private generateRefreshToken(profile: IUserProfile): string {
    const payload = {
      sub: profile.id,
      role: profile.role.name,
      permissions: profile.role.permissions,
      email: profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      roleId: profile.role.id,
      jti: uuidv4(),
      type: 'refresh' as const,
    };

    return this.jwtService.sign(payload, {
      secret: this.getRefreshSecret(),
      expiresIn: this.configService.get<string>('jwt.refreshExpiresIn', '7d'),
    });
  }

  private decodeRefreshToken(refreshToken: string): IRefreshJwtPayload | null {
    try {
      return this.jwtService.verify<IRefreshJwtPayload>(refreshToken, {
        secret: this.getRefreshSecret(),
        ignoreExpiration: true,
      });
    } catch {
      const decoded = this.jwtService.decode(refreshToken);

      if (!decoded || typeof decoded !== 'object') {
        return null;
      }

      return decoded as IRefreshJwtPayload;
    }
  }

  private isJwtRefreshToken(refreshToken: string): boolean {
    return refreshToken.startsWith('eyJ');
  }

  private getRefreshSecret(): string {
    const secret = this.configService.get<string>('jwt.refreshSecret');

    if (!secret) {
      throw new UnauthorizedException('Refresh token configuration is invalid');
    }

    return secret;
  }

  private mapProfileFromRefreshPayload(payload: IRefreshJwtPayload): IUserProfile {
    return {
      id: payload.sub,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      role: {
        id: payload.roleId,
        name: payload.role,
        permissions: [...payload.permissions],
      },
    };
  }

  private mapUserProfile(
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: { id: string; name: string };
    },
    permissions: ReadonlyArray<string>,
  ): IUserProfile {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: {
        id: user.role.id,
        name: user.role.name,
        permissions,
      },
    };
  }

  private async checkRateLimit(ipAddress: string): Promise<void> {
    try {
      const key = `rate_limit:login:${ipAddress}`;
      const attempts = await this.redisService.getClient().get(key);
      const count = attempts ? parseInt(attempts, 10) : 0;

      if (count >= 5) {
        throw new UnauthorizedException('Too many login attempts. Please try again later.');
      }
    } catch (error: unknown) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
    }
  }

  private async incrementRateLimit(ipAddress: string): Promise<void> {
    try {
      const key = `rate_limit:login:${ipAddress}`;
      const client = this.redisService.getClient();
      const count = await client.incr(key);

      if (count === 1) {
        await client.expire(key, 900);
      }
    } catch {
      // Redis unavailable — do not block login on infrastructure failures
    }
  }

  private async clearRateLimit(ipAddress: string): Promise<void> {
    try {
      await this.redisService.getClient().del(`rate_limit:login:${ipAddress}`);
    } catch {
      // Redis unavailable — best-effort cleanup
    }
  }

  private async blacklistToken(token: string): Promise<void> {
    try {
      const ttl = this.refreshExpiresInDays * 24 * 60 * 60;
      await this.redisService.getClient().setex(`blacklist:refresh:${token}`, ttl, '1');
    } catch {
      // Legacy DB tokens only — best-effort blacklist
    }
  }
}
