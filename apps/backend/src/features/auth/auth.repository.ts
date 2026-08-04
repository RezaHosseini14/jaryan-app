import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '@/shared/prisma/prisma.service';

const userAuthSelect = {
  id: true,
  email: true,
  passwordHash: true,
  firstName: true,
  lastName: true,
  roleId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  role: {
    select: {
      id: true,
      name: true,
      permissions: {
        select: {
          permission: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  },
} as const;

type IUserWithRole = Prisma.UserGetPayload<{
  select: typeof userAuthSelect;
}>;

type IRefreshTokenWithUser = Prisma.RefreshTokenGetPayload<{
  include: {
    user: {
      select: typeof userAuthSelect;
    };
  };
}>;

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByEmail(email: string): Promise<IUserWithRole | null> {
    return this.prisma.user.findFirst({
      where: { email, deletedAt: null },
      select: userAuthSelect,
    });
  }

  async findUserById(id: string): Promise<IUserWithRole | null> {
    return this.prisma.user.findFirst({
      where: { id, deletedAt: null, isActive: true },
      select: userAuthSelect,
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
          select: userAuthSelect,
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
