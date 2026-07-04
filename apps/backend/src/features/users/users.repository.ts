import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import {
  ROLE_NAMES,
  SORT_ORDERS,
  USER_SORT_FIELDS,
  type SortOrder,
  type UserSortField,
} from '@jaryan/shared';

import { PrismaService } from '@/shared/prisma/prisma.service';

export interface IListUsersInput {
  readonly page: number;
  readonly limit: number;
  readonly search?: string;
  readonly roleId?: string;
  readonly isActive?: boolean;
  readonly sortBy?: UserSortField;
  readonly order?: SortOrder;
}

export interface ICreateUserRecordInput {
  readonly email: string;
  readonly passwordHash: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly roleId: string;
  readonly isActive: boolean;
}

export interface IUpdateUserRecordInput {
  readonly email?: string;
  readonly passwordHash?: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly roleId?: string;
  readonly isActive?: boolean;
}

const USER_ROLE_SELECT = {
  id: true,
  name: true,
} as const;

const USER_INCLUDE = {
  role: {
    select: USER_ROLE_SELECT,
  },
} as const;

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(input: IListUsersInput) {
    const where = this.buildWhere(input);
    const skip = (input.page - 1) * input.limit;
    const orderBy = this.buildOrderBy(input.sortBy, input.order);

    const [items, totalItems] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: USER_INCLUDE,
        orderBy,
        skip,
        take: input.limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items, totalItems };
  }

  async findById(id: string) {
    return this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: USER_INCLUDE,
    });
  }

  async findByEmail(email: string, excludeId?: string) {
    return this.prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  async findRoleById(roleId: string) {
    return this.prisma.role.findUnique({
      where: { id: roleId },
      select: USER_ROLE_SELECT,
    });
  }

  async listRoles() {
    return this.prisma.role.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async countActiveSuperAdmins(excludeUserId?: string): Promise<number> {
    return this.prisma.user.count({
      where: {
        deletedAt: null,
        isActive: true,
        role: { name: ROLE_NAMES.SUPER_ADMIN },
        ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
      },
    });
  }

  async create(input: ICreateUserRecordInput) {
    return this.prisma.user.create({
      data: {
        email: input.email,
        passwordHash: input.passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        roleId: input.roleId,
        isActive: input.isActive,
      },
      include: USER_INCLUDE,
    });
  }

  async update(id: string, input: IUpdateUserRecordInput) {
    return this.prisma.user.update({
      where: { id },
      data: {
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.passwordHash !== undefined ? { passwordHash: input.passwordHash } : {}),
        ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
        ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
        ...(input.roleId !== undefined ? { roleId: input.roleId } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      include: USER_INCLUDE,
    });
  }

  async softDelete(id: string) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.refreshToken.updateMany({
        where: {
          userId: id,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });

      return transaction.user.update({
        where: { id },
        data: {
          deletedAt: new Date(),
          isActive: false,
        },
        include: USER_INCLUDE,
      });
    });
  }

  async revokeRefreshTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  private buildWhere(input: IListUsersInput): Prisma.UserWhereInput {
    const filters: Prisma.UserWhereInput[] = [{ deletedAt: null }];

    if (input.roleId) {
      filters.push({ roleId: input.roleId });
    }

    if (input.isActive !== undefined) {
      filters.push({ isActive: input.isActive });
    }

    if (input.search) {
      filters.push({
        OR: [
          { email: { contains: input.search, mode: 'insensitive' } },
          { firstName: { contains: input.search, mode: 'insensitive' } },
          { lastName: { contains: input.search, mode: 'insensitive' } },
        ],
      });
    }

    return { AND: filters };
  }

  private buildOrderBy(
    sortBy: UserSortField | undefined,
    order: SortOrder | undefined,
  ): Prisma.UserOrderByWithRelationInput {
    const direction = order === SORT_ORDERS.ASC ? 'asc' : 'desc';

    switch (sortBy) {
      case USER_SORT_FIELDS.EMAIL:
        return { email: direction };
      case USER_SORT_FIELDS.FIRST_NAME:
        return { firstName: direction };
      case USER_SORT_FIELDS.LAST_NAME:
        return { lastName: direction };
      case USER_SORT_FIELDS.UPDATED_AT:
        return { updatedAt: direction };
      case USER_SORT_FIELDS.CREATED_AT:
      default:
        return { createdAt: direction };
    }
  }
}
