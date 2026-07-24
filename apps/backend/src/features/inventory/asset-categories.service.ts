import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  ASSET_CATEGORY_SORT_FIELDS,
  SORT_ORDERS,
  type IAssetCategory,
  type IAssetCategoryListQuery,
  type ICreateAssetCategoryInput,
  type IPaginatedResponse,
  type IUpdateAssetCategoryInput,
} from '@jaryan/shared';

import {
  AssetCategoriesRepository,
  type ICreateAssetCategoryRecordInput,
  type IListAssetCategoriesInput,
  type IUpdateAssetCategoryRecordInput,
} from './asset-categories.repository';
import { AuditLogsService } from '@/features/audit-logs/audit-logs.service';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

interface IAssetCategoryRecord {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly _count?: {
    readonly assets: number;
  };
}

@Injectable()
export class AssetCategoriesService {
  constructor(
    private readonly assetCategoriesRepository: AssetCategoriesRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(
    query: IAssetCategoryListQuery,
  ): Promise<IPaginatedResponse<IAssetCategory>> {
    const input = this.toListInput(query);
    const { items, totalItems } = await this.assetCategoriesRepository.findMany(input);

    return {
      items: items.map((item) => this.mapCategory(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / input.limit)),
    };
  }

  async findById(id: string): Promise<IAssetCategory> {
    const category = await this.assetCategoriesRepository.findById(id);

    if (!category) {
      throw new NotFoundException('Asset category not found');
    }

    return this.mapCategory(category);
  }

  async create(
    input: ICreateAssetCategoryInput,
    actor: IAuthenticatedUser,
  ): Promise<IAssetCategory> {
    const name = input.name.trim();
    await this.assertNameAvailable(name);

    const recordInput: ICreateAssetCategoryRecordInput = {
      name,
      description: this.normalizeOptionalText(input.description),
    };

    const category = await this.assetCategoriesRepository.create(recordInput);

    await this.auditLogsService.create({
      action: 'inventory.category.create',
      entityType: 'AssetCategory',
      entityId: category.id,
      userId: actor.id,
      changes: { name: category.name },
    });

    return this.mapCategory(category);
  }

  async update(
    id: string,
    input: IUpdateAssetCategoryInput,
    actor: IAuthenticatedUser,
  ): Promise<IAssetCategory> {
    const existing = await this.assetCategoriesRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Asset category not found');
    }

    if (input.name !== undefined) {
      await this.assertNameAvailable(input.name.trim(), id);
    }

    const recordInput: IUpdateAssetCategoryRecordInput = {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.description !== undefined
        ? { description: this.normalizeOptionalText(input.description) }
        : {}),
    };

    const category = await this.assetCategoriesRepository.update(id, recordInput);

    await this.auditLogsService.create({
      action: 'inventory.category.update',
      entityType: 'AssetCategory',
      entityId: category.id,
      userId: actor.id,
      changes: {
        ...(input.name !== undefined ? { name: category.name } : {}),
        ...(input.description !== undefined ? { description: category.description } : {}),
      },
    });

    return this.mapCategory(category);
  }

  async remove(id: string, actor: IAuthenticatedUser): Promise<IAssetCategory> {
    const existing = await this.assetCategoriesRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Asset category not found');
    }

    const assetCount = await this.assetCategoriesRepository.countAssets(id);

    if (assetCount > 0) {
      throw new BadRequestException('Cannot delete category with active assets');
    }

    const category = await this.assetCategoriesRepository.remove(id);

    await this.auditLogsService.create({
      action: 'inventory.category.delete',
      entityType: 'AssetCategory',
      entityId: category.id,
      userId: actor.id,
      changes: { name: category.name, deleted: true },
    });

    return this.mapCategory(category);
  }

  private toListInput(query: IAssetCategoryListQuery): IListAssetCategoriesInput {
    return {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      search: query.search?.trim() || undefined,
      sortBy: query.sortBy ?? ASSET_CATEGORY_SORT_FIELDS.CREATED_AT,
      order: query.order ?? SORT_ORDERS.DESC,
    };
  }

  private async assertNameAvailable(name: string, excludeId?: string): Promise<void> {
    const existing = await this.assetCategoriesRepository.findByName(name, excludeId);

    if (existing) {
      throw new ConflictException('An asset category with this name already exists');
    }
  }

  private normalizeOptionalText(value: string | null | undefined): string | null | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (value === null) {
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private mapCategory(category: IAssetCategoryRecord): IAssetCategory {
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      ...(category._count ? { assetCount: category._count.assets } : {}),
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };
  }
}
