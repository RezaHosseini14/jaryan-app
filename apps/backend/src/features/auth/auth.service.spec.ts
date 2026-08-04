import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';

import { AuditLogsService } from '@/features/audit-logs/audit-logs.service';
import { RedisService } from '@/shared/redis/redis.service';

import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
import { RefreshTokenRevocationService } from './refresh-token-revocation.service';

describe('AuthService', () => {
  let service: AuthService;
  let authRepository: jest.Mocked<AuthRepository>;
  let refreshTokenRevocationService: jest.Mocked<RefreshTokenRevocationService>;
  let redisClient: {
    get: jest.Mock;
    incr: jest.Mock;
    expire: jest.Mock;
    del: jest.Mock;
    setex: jest.Mock;
  };

  const mockUser = {
    id: 'user-1',
    email: 'test@jaryan.local',
    passwordHash: '',
    firstName: 'Test',
    lastName: 'User',
    roleId: 'role-1',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    role: {
      id: 'role-1',
      name: 'ADMIN',
      description: 'Admin',
      createdAt: new Date(),
      updatedAt: new Date(),
      permissions: [
        {
          roleId: 'role-1',
          permissionId: 'perm-1',
          permission: {
            id: 'perm-1',
            name: 'events.read',
            description: 'Read events',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
      ],
    },
  };

  beforeEach(async () => {
    redisClient = {
      get: jest.fn().mockResolvedValue(null),
      incr: jest.fn().mockResolvedValue(1),
      expire: jest.fn().mockResolvedValue(1),
      del: jest.fn().mockResolvedValue(1),
      setex: jest.fn().mockResolvedValue('OK'),
    };

    authRepository = {
      findUserByEmail: jest.fn(),
      findUserById: jest.fn(),
      createRefreshToken: jest.fn().mockResolvedValue({}),
      findRefreshTokenWithUser: jest.fn(),
      rotateRefreshToken: jest.fn(),
      revokeRefreshToken: jest.fn(),
      revokeAllUserTokens: jest.fn(),
    } as unknown as jest.Mocked<AuthRepository>;

    refreshTokenRevocationService = {
      revoke: jest.fn(),
      isRevoked: jest.fn().mockReturnValue(false),
    } as unknown as jest.Mocked<RefreshTokenRevocationService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: AuthRepository, useValue: authRepository },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn((payload: { type?: string }, options?: { secret?: string }) => {
              if (options?.secret || payload.type === 'refresh') {
                return 'refresh-token-jwt';
              }

              return 'access-token';
            }),
            verify: jest.fn(),
            decode: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: unknown) => {
              if (key === 'app.cookieSecure') return false;
              if (key === 'jwt.refreshSecret') return 'test-refresh-secret-min-32-characters';
              if (key === 'jwt.refreshExpiresIn') return '7d';
              return defaultValue;
            }),
          },
        },
        {
          provide: RedisService,
          useValue: { getClient: () => redisClient },
        },
        {
          provide: AuditLogsService,
          useValue: { create: jest.fn().mockResolvedValue({}) },
        },
        {
          provide: RefreshTokenRevocationService,
          useValue: refreshTokenRevocationService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    mockUser.passwordHash = await argon2.hash('Password123!', { type: argon2.argon2id });
  });

  describe('login', () => {
    it('should_login_when_credentials_are_valid', async () => {
      authRepository.findUserByEmail.mockResolvedValue(mockUser);

      const result = await service.login(
        { email: 'test@jaryan.local', password: 'Password123!' },
        '127.0.0.1',
      );

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token-jwt');
      expect(result.user.email).toBe('test@jaryan.local');
      expect(authRepository.createRefreshToken).not.toHaveBeenCalled();
    });

    it('should_reject_login_when_password_is_invalid', async () => {
      authRepository.findUserByEmail.mockResolvedValue(mockUser);

      await expect(
        service.login({ email: 'test@jaryan.local', password: 'wrong' }, '127.0.0.1'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should_reject_login_when_user_not_found', async () => {
      authRepository.findUserByEmail.mockResolvedValue(null);

      await expect(
        service.login({ email: 'missing@jaryan.local', password: 'Password123!' }, '127.0.0.1'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refresh', () => {
    it('should_refresh_when_jwt_refresh_token_is_valid', async () => {
      const jwtService = service['jwtService'] as JwtService;
      jest.spyOn(jwtService, 'verify').mockReturnValue({
        sub: 'user-1',
        role: 'ADMIN',
        permissions: ['events.read'],
        email: 'test@jaryan.local',
        firstName: 'Test',
        lastName: 'User',
        roleId: 'role-1',
        jti: 'jti-1',
        type: 'refresh',
      });

      const result = await service.refresh('eyJrefresh-token');

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token-jwt');
      expect(authRepository.findRefreshTokenWithUser).not.toHaveBeenCalled();
    });
  });

  describe('getProfileFromAuthUser', () => {
    it('should_map_authenticated_user_to_profile', () => {
      const profile = service.getProfileFromAuthUser({
        id: 'user-1',
        email: 'test@jaryan.local',
        firstName: 'Test',
        lastName: 'User',
        role: 'ADMIN',
        roleId: 'role-1',
        permissions: ['events.read'],
      });

      expect(profile).toEqual({
        id: 'user-1',
        email: 'test@jaryan.local',
        firstName: 'Test',
        lastName: 'User',
        role: {
          id: 'role-1',
          name: 'ADMIN',
          permissions: ['events.read'],
        },
      });
    });
  });

  describe('getProfile', () => {
    it('should_return_user_profile', async () => {
      authRepository.findUserById.mockResolvedValue(mockUser);

      const profile = await service.getProfile('user-1');

      expect(profile.email).toBe('test@jaryan.local');
      expect(profile.role.name).toBe('ADMIN');
    });
  });
});
