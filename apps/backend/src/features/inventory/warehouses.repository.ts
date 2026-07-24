import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import {
  SORT_ORDERS,
  WAREHOUSE_SORT_FIELDS,
  type SortOrder,
  type WarehouseSortField,
} from '@jaryan/shared';

import { PrismaService } from '@/shared/prisma/prisma.service';

export interface IListWarehousesInput {
  readonly page: number;
  readonly limit: number;
  readonly search?: string;
  readonly isActive?: boolean;
  readonly sortBy?: WarehouseSortField;
  readonly order?: SortOrder;
}

export interface ICreateWarehouseRecordInput {
  readonly name: string;
  readonly code: string;
  readonly address?: string | null;
  readonly description?: string | null;
  readonly managerId?: string | null;
  readonly isActive: boolean;
}

export interface IUpdateWarehouseRecordInput {
  readonly name?: string;
  readonly code?: string;
  readonly address?: string | null;
  readonly description?: string | null;
  readonly managerId?: string | null;
  readonly isActive?: boolean;
}

const USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
} as const;

const WAREHOUSE_INCLUDE = {
  manager: {
    select: USER_SELECT,
  },
  _count: {
    select: {
      assets: {
        where: { deletedAt: null },
      },
    },
  },
} as const;

@Injectable()
export class WarehousesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(input: IListWarehousesInput) {
    const where = this.buildWhere(input);
    const skip = (input.page - 1) * input.limit;
    const orderBy = this.buildOrderBy(input.sortBy, input.order);

    const [items, totalItems] = await Promise.all([
      this.prisma.warehouse.findMany({
        where,
        include: WAREHOUSE_INCLUDE,
        orderBy,
        skip,
        take: input.limit,
      }),
      this.prisma.warehouse.count({ where }),
    ]);

    return { items, totalItems };
  }

  async findById(id: string) {
    return this.prisma.warehouse.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: WAREHOUSE_INCLUDE,
    });
  }

  async findByCode(code: string, excludeId?: string) {
    return this.prisma.warehouse.findFirst({
      where: {
        code,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  async countActiveAssets(warehouseId: string): Promise<number> {
    return this.prisma.asset.count({
      where: {
        warehouseId,
        deletedAt: null,
      },
    });
  }

  async create(input: ICreateWarehouseRecordInput) {
    return this.prisma.warehouse.create({
      data: {
        name: input.name,
        code: input.code,
        address: input.address ?? null,
        description: input.description ?? null,
        managerId: input.managerId ?? null,
        isActive: input.isActive,
      },
      include: WAREHOUSE_INCLUDE,
    });
  }

  async update(id: string, input: IUpdateWarehouseRecordInput) {
    return this.prisma.warehouse.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.code !== undefined ? { code: input.code } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.managerId !== undefined ? { managerId: input.managerId } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      include: WAREHOUSE_INCLUDE,
    });
  }

  async softDelete(id: string) {
    return this.prisma.warehouse.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
      include: WAREHOUSE_INCLUDE,
    });
  }

  async findActiveUserId(id: string): Promise<string | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
        isActive: true,
      },
      select: { id: true },
    });

    return user?.id ?? null;
  }

  private buildWhere(input: IListWarehousesInput): Prisma.WarehouseWhereInput {
    const filters: Prisma.WarehouseWhereInput[] = [{ deletedAt: null }];

    if (input.isActive !== undefined) {
      filters.push({ isActive: input.isActive });
    }

    if (input.search) {
      filters.push({
        OR: [
          { name: { contains: input.search, mode: 'insensitive' } },
          { code: { contains: input.search, mode: 'insensitive' } },
          { address: { contains: input.search, mode: 'insensitive' } },
        ],
      });
    }

    return { AND: filters };
  }

  private buildOrderBy(
    sortBy: WarehouseSortField | undefined,
    order: SortOrder | undefined,
  ): Prisma.WarehouseOrderByWithRelationInput {
    const direction = order === SORT_ORDERS.ASC ? 'asc' : 'desc';

    switch (sortBy) {
      case WAREHOUSE_SORT_FIELDS.NAME:
        return { name: direction };
      case WAREHOUSE_SORT_FIELDS.CODE:
        return { code: direction };
      case WAREHOUSE_SORT_FIELDS.UPDATED_AT:
        return { updatedAt: direction };
      case WAREHOUSE_SORT_FIELDS.CREATED_AT:
      default:
        return { createdAt: direction };
    }
  }
}
