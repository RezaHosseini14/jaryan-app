import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '@/shared/prisma/prisma.service';

const userWithRoleInclude = {
  role: {
    include: {
      permissions: {
        include: { permission: true },
      },
    },
  },
} as const;

type IUserWithRole = Prisma.UserGetPayload<{
  include: typeof userWithRoleInclude;
}>;

type IRefreshTokenWithUser = Prisma.RefreshTokenGetPayload<{
  include: {
    user: {
      include: typeof userWithRoleInclude;
    };
  };
}>;

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByEmail(email: string): Promise<IUserWithRole | null> {
    return this.prisma.user.findUnique({
      where: { email, deletedAt: null },
      include: userWithRoleInclude,
    });
  }

  async findUserById(id: string): Promise<IUserWithRole | null> {
    return this.prisma.user.findUnique({
      where: { id, deletedAt: null, isActive: true },
      include: userWithRoleInclude,
    });
  }

  async createRefreshToken(userId: string, token: string, expiresAt: Date) {
    return this.prisma.refreshToken.create({
      data: { userId, token, expiresAt },
    });
  }

  async findRefreshTokenWithUser(token: string): Promise<IRefreshTokenWithUser | null> {
    return this.prisma.refreshToken.findUnique({
      where: { token },
      include: {
        user: {
          include: userWithRoleInclude,
        },
      },
    });
  }

  async rotateRefreshToken(
    oldToken: string,
    userId: string,
    newToken: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.refreshToken.updateMany({
        where: { token: oldToken, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      this.prisma.refreshToken.create({
        data: { userId, token: newToken, expiresAt },
      }),
    ]);
  }

  async revokeRefreshToken(token: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { token, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
