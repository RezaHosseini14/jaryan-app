import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import {
  ASSET_CATEGORY_SORT_FIELDS,
  SORT_ORDERS,
  type AssetCategorySortField,
  type SortOrder,
} from '@jaryan/shared';

import { PrismaService } from '@/shared/prisma/prisma.service';

export interface IListAssetCategoriesInput {
  readonly page: number;
  readonly limit: number;
  readonly search?: string;
  readonly sortBy?: AssetCategorySortField;
  readonly order?: SortOrder;
}

export interface ICreateAssetCategoryRecordInput {
  readonly name: string;
  readonly description?: string | null;
}

export interface IUpdateAssetCategoryRecordInput {
  readonly name?: string;
  readonly description?: string | null;
}

const CATEGORY_INCLUDE = {
  _count: {
    select: {
      assets: {
        where: { deletedAt: null },
      },
    },
  },
} as const;

@Injectable()
export class AssetCategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(input: IListAssetCategoriesInput) {
    const where = this.buildWhere(input);
    const skip = (input.page - 1) * input.limit;
    const orderBy = this.buildOrderBy(input.sortBy, input.order);

    const [items, totalItems] = await Promise.all([
      this.prisma.assetCategory.findMany({
        where,
        include: CATEGORY_INCLUDE,
        orderBy,
        skip,
        take: input.limit,
      }),
      this.prisma.assetCategory.count({ where }),
    ]);

    return { items, totalItems };
  }

  async findById(id: string) {
    return this.prisma.assetCategory.findUnique({
      where: { id },
      include: CATEGORY_INCLUDE,
    });
  }

  async findByName(name: string, excludeId?: string) {
    return this.prisma.assetCategory.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  async countAssets(categoryId: string): Promise<number> {
    return this.prisma.asset.count({
      where: {
        categoryId,
        deletedAt: null,
      },
    });
  }

  async create(input: ICreateAssetCategoryRecordInput) {
    return this.prisma.assetCategory.create({
      data: {
        name: input.name,
        description: input.description ?? null,
      },
      include: CATEGORY_INCLUDE,
    });
  }

  async update(id: string, input: IUpdateAssetCategoryRecordInput) {
    return this.prisma.assetCategory.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
      },
      include: CATEGORY_INCLUDE,
    });
  }

  async remove(id: string) {
    return this.prisma.assetCategory.delete({
      where: { id },
      include: CATEGORY_INCLUDE,
    });
  }

  async countByIds(ids: ReadonlyArray<string>): Promise<number> {
    if (ids.length === 0) {
      return 0;
    }

    return this.prisma.assetCategory.count({
      where: { id: { in: [...ids] } },
    });
  }

  private buildWhere(input: IListAssetCategoriesInput): Prisma.AssetCategoryWhereInput {
    if (!input.search) {
      return {};
    }

    return {
      OR: [
        { name: { contains: input.search, mode: 'insensitive' } },
        { description: { contains: input.search, mode: 'insensitive' } },
      ],
    };
  }

  private buildOrderBy(
    sortBy: AssetCategorySortField | undefined,
    order: SortOrder | undefined,
  ): Prisma.AssetCategoryOrderByWithRelationInput {
    const direction = order === SORT_ORDERS.ASC ? 'asc' : 'desc';

    switch (sortBy) {
      case ASSET_CATEGORY_SORT_FIELDS.NAME:
        return { name: direction };
      case ASSET_CATEGORY_SORT_FIELDS.UPDATED_AT:
        return { updatedAt: direction };
      case ASSET_CATEGORY_SORT_FIELDS.CREATED_AT:
      default:
        return { createdAt: direction };
    }
  }
}
