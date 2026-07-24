import { Injectable } from '@nestjs/common';
import type { AssetStatus, Prisma } from '@prisma/client';

import {
  ASSET_SORT_FIELDS,
  SORT_ORDERS,
  type AssetSortField,
  type SortOrder,
} from '@jaryan/shared';

import { PrismaService } from '@/shared/prisma/prisma.service';

export interface IListAssetsInput {
  readonly page: number;
  readonly limit: number;
  readonly search?: string;
  readonly status?: AssetStatus;
  readonly warehouseId?: string;
  readonly categoryId?: string;
  readonly responsibleUserId?: string;
  readonly sortBy?: AssetSortField;
  readonly order?: SortOrder;
}

export interface ICreateAssetRecordInput {
  readonly code: string;
  readonly name: string;
  readonly categoryId: string;
  readonly status: AssetStatus;
  readonly warehouseId: string;
  readonly responsibleUserId?: string | null;
  readonly photoId?: string | null;
  readonly purchaseDate?: Date | null;
  readonly purchasePrice?: string | null;
}

export interface IUpdateAssetRecordInput {
  readonly code?: string;
  readonly name?: string;
  readonly categoryId?: string;
  readonly status?: AssetStatus;
  readonly warehouseId?: string;
  readonly responsibleUserId?: string | null;
  readonly photoId?: string | null;
  readonly purchaseDate?: Date | null;
  readonly purchasePrice?: string | null;
}

export interface ICreateTransferRecordInput {
  readonly assetId: string;
  readonly fromWarehouseId: string;
  readonly toWarehouseId: string;
  readonly transferredById: string;
  readonly reason?: string | null;
}

export interface IListAssetTransfersInput {
  readonly page: number;
  readonly limit: number;
  readonly assetId?: string;
  readonly warehouseId?: string;
}

const USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
} as const;

const WAREHOUSE_SELECT = {
  id: true,
  name: true,
  code: true,
} as const;

const CATEGORY_SELECT = {
  id: true,
  name: true,
} as const;

const ASSET_INCLUDE = {
  category: {
    select: CATEGORY_SELECT,
  },
  warehouse: {
    select: WAREHOUSE_SELECT,
  },
  responsibleUser: {
    select: USER_SELECT,
  },
} as const;

const TRANSFER_INCLUDE = {
  asset: {
    select: {
      id: true,
      code: true,
      name: true,
    },
  },
  fromWarehouse: {
    select: WAREHOUSE_SELECT,
  },
  toWarehouse: {
    select: WAREHOUSE_SELECT,
  },
  transferredBy: {
    select: USER_SELECT,
  },
} as const;

@Injectable()
export class AssetsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(input: IListAssetsInput) {
    const where = this.buildWhere(input);
    const skip = (input.page - 1) * input.limit;
    const orderBy = this.buildOrderBy(input.sortBy, input.order);

    const [items, totalItems] = await Promise.all([
      this.prisma.asset.findMany({
        where,
        include: ASSET_INCLUDE,
        orderBy,
        skip,
        take: input.limit,
      }),
      this.prisma.asset.count({ where }),
    ]);

    return { items, totalItems };
  }

  async findById(id: string) {
    return this.prisma.asset.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: ASSET_INCLUDE,
    });
  }

  async findByCode(code: string, excludeId?: string) {
    return this.prisma.asset.findFirst({
      where: {
        code,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  async create(input: ICreateAssetRecordInput) {
    return this.prisma.asset.create({
      data: {
        code: input.code,
        name: input.name,
        categoryId: input.categoryId,
        status: input.status,
        warehouseId: input.warehouseId,
        responsibleUserId: input.responsibleUserId ?? null,
        photoId: input.photoId ?? null,
        purchaseDate: input.purchaseDate ?? null,
        purchasePrice: input.purchasePrice ?? null,
      },
      include: ASSET_INCLUDE,
    });
  }

  async update(id: string, input: IUpdateAssetRecordInput) {
    return this.prisma.asset.update({
      where: { id },
      data: {
        ...(input.code !== undefined ? { code: input.code } : {}),
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.warehouseId !== undefined ? { warehouseId: input.warehouseId } : {}),
        ...(input.responsibleUserId !== undefined
          ? { responsibleUserId: input.responsibleUserId }
          : {}),
        ...(input.photoId !== undefined ? { photoId: input.photoId } : {}),
        ...(input.purchaseDate !== undefined ? { purchaseDate: input.purchaseDate } : {}),
        ...(input.purchasePrice !== undefined ? { purchasePrice: input.purchasePrice } : {}),
      },
      include: ASSET_INCLUDE,
    });
  }

  async softDelete(id: string) {
    return this.prisma.asset.update({
      where: { id },
      data: { deletedAt: new Date() },
      include: ASSET_INCLUDE,
    });
  }

  async transfer(input: ICreateTransferRecordInput) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.asset.update({
        where: { id: input.assetId },
        data: { warehouseId: input.toWarehouseId },
      });

      return transaction.assetTransfer.create({
        data: {
          assetId: input.assetId,
          fromWarehouseId: input.fromWarehouseId,
          toWarehouseId: input.toWarehouseId,
          transferredById: input.transferredById,
          reason: input.reason ?? null,
        },
        include: TRANSFER_INCLUDE,
      });
    });
  }

  async findTransfers(input: IListAssetTransfersInput) {
    const where = this.buildTransferWhere(input);
    const skip = (input.page - 1) * input.limit;

    const [items, totalItems] = await Promise.all([
      this.prisma.assetTransfer.findMany({
        where,
        include: TRANSFER_INCLUDE,
        orderBy: { transferredAt: 'desc' },
        skip,
        take: input.limit,
      }),
      this.prisma.assetTransfer.count({ where }),
    ]);

    return { items, totalItems };
  }

  async findActiveWarehouseId(id: string): Promise<string | null> {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: {
        id,
        deletedAt: null,
        isActive: true,
      },
      select: { id: true },
    });

    return warehouse?.id ?? null;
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

  async countActiveMedia(id: string): Promise<number> {
    return this.prisma.media.count({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async countCategories(ids: ReadonlyArray<string>): Promise<number> {
    if (ids.length === 0) {
      return 0;
    }

    return this.prisma.assetCategory.count({
      where: { id: { in: [...ids] } },
    });
  }

  private buildWhere(input: IListAssetsInput): Prisma.AssetWhereInput {
    const filters: Prisma.AssetWhereInput[] = [{ deletedAt: null }];

    if (input.status) {
      filters.push({ status: input.status });
    }

    if (input.warehouseId) {
      filters.push({ warehouseId: input.warehouseId });
    }

    if (input.categoryId) {
      filters.push({ categoryId: input.categoryId });
    }

    if (input.responsibleUserId) {
      filters.push({ responsibleUserId: input.responsibleUserId });
    }

    if (input.search) {
      filters.push({
        OR: [
          { code: { contains: input.search, mode: 'insensitive' } },
          { name: { contains: input.search, mode: 'insensitive' } },
        ],
      });
    }

    return { AND: filters };
  }

  private buildTransferWhere(input: IListAssetTransfersInput): Prisma.AssetTransferWhereInput {
    const filters: Prisma.AssetTransferWhereInput[] = [];

    if (input.assetId) {
      filters.push({ assetId: input.assetId });
    }

    if (input.warehouseId) {
      filters.push({
        OR: [
          { fromWarehouseId: input.warehouseId },
          { toWarehouseId: input.warehouseId },
        ],
      });
    }

    return filters.length > 0 ? { AND: filters } : {};
  }

  private buildOrderBy(
    sortBy: AssetSortField | undefined,
    order: SortOrder | undefined,
  ): Prisma.AssetOrderByWithRelationInput {
    const direction = order === SORT_ORDERS.ASC ? 'asc' : 'desc';

    switch (sortBy) {
      case ASSET_SORT_FIELDS.NAME:
        return { name: direction };
      case ASSET_SORT_FIELDS.CODE:
        return { code: direction };
      case ASSET_SORT_FIELDS.STATUS:
        return { status: direction };
      case ASSET_SORT_FIELDS.PURCHASE_DATE:
        return { purchaseDate: direction };
      case ASSET_SORT_FIELDS.UPDATED_AT:
        return { updatedAt: direction };
      case ASSET_SORT_FIELDS.CREATED_AT:
      default:
        return { createdAt: direction };
    }
  }
}
