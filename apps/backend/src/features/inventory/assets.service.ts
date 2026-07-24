import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AssetStatus } from '@prisma/client';
import type { Decimal } from '@prisma/client/runtime/library';

import {
  ASSET_SORT_FIELDS,
  ASSET_STATUSES,
  MAX_ASSET_PURCHASE_PRICE,
  SORT_ORDERS,
  type IAsset,
  type IAssetListQuery,
  type IAssetTransfer,
  type IAssetTransferListQuery,
  type ICreateAssetInput,
  type IPaginatedResponse,
  type ITransferAssetInput,
  type IUpdateAssetInput,
} from '@jaryan/shared';

import {
  AssetsRepository,
  type ICreateAssetRecordInput,
  type ICreateTransferRecordInput,
  type IListAssetsInput,
  type IListAssetTransfersInput,
  type IUpdateAssetRecordInput,
} from './assets.repository';
import { AuditLogsService } from '@/features/audit-logs/audit-logs.service';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

interface IInventoryUserRecord {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
}

interface IWarehouseSummaryRecord {
  readonly id: string;
  readonly name: string;
  readonly code: string;
}

interface ICategorySummaryRecord {
  readonly id: string;
  readonly name: string;
}

interface IAssetRecord {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly categoryId: string;
  readonly category: ICategorySummaryRecord;
  readonly status: AssetStatus;
  readonly warehouseId: string;
  readonly warehouse: IWarehouseSummaryRecord;
  readonly responsibleUserId: string | null;
  readonly responsibleUser: IInventoryUserRecord | null;
  readonly photoId: string | null;
  readonly purchaseDate: Date | null;
  readonly purchasePrice: Decimal | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

interface IAssetTransferRecord {
  readonly id: string;
  readonly assetId: string;
  readonly fromWarehouseId: string;
  readonly fromWarehouse: IWarehouseSummaryRecord;
  readonly toWarehouseId: string;
  readonly toWarehouse: IWarehouseSummaryRecord;
  readonly transferredById: string;
  readonly transferredBy: IInventoryUserRecord;
  readonly reason: string | null;
  readonly transferredAt: Date;
  readonly createdAt: Date;
}

@Injectable()
export class AssetsService {
  constructor(
    private readonly assetsRepository: AssetsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(query: IAssetListQuery): Promise<IPaginatedResponse<IAsset>> {
    const input = this.toListInput(query);
    const { items, totalItems } = await this.assetsRepository.findMany(input);

    return {
      items: items.map((item) => this.mapAsset(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / input.limit)),
    };
  }

  async findById(id: string): Promise<IAsset> {
    const asset = await this.assetsRepository.findById(id);

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    return this.mapAsset(asset);
  }

  async create(input: ICreateAssetInput, actor: IAuthenticatedUser): Promise<IAsset> {
    const code = input.code.trim().toUpperCase();
    await this.assertCodeAvailable(code);
    await this.validateRelations(input);

    const recordInput: ICreateAssetRecordInput = {
      code,
      name: input.name.trim(),
      categoryId: input.categoryId,
      status: input.status ?? ASSET_STATUSES.AVAILABLE,
      warehouseId: input.warehouseId,
      responsibleUserId: input.responsibleUserId ?? null,
      photoId: input.photoId ?? null,
      purchaseDate: this.toDateOrNull(input.purchaseDate),
      purchasePrice: this.normalizePrice(input.purchasePrice),
    };

    const asset = await this.assetsRepository.create(recordInput);

    await this.auditLogsService.create({
      action: 'inventory.asset.create',
      entityType: 'Asset',
      entityId: asset.id,
      userId: actor.id,
      changes: { code: asset.code, name: asset.name },
    });

    return this.mapAsset(asset);
  }

  async update(
    id: string,
    input: IUpdateAssetInput,
    actor: IAuthenticatedUser,
  ): Promise<IAsset> {
    const existing = await this.assetsRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Asset not found');
    }

    if (input.code !== undefined) {
      await this.assertCodeAvailable(input.code.trim().toUpperCase(), id);
    }

    await this.validateRelations({
      categoryId: input.categoryId,
      warehouseId: input.warehouseId,
      responsibleUserId: input.responsibleUserId,
      photoId: input.photoId,
    });

    const recordInput: IUpdateAssetRecordInput = {
      ...(input.code !== undefined ? { code: input.code.trim().toUpperCase() } : {}),
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.warehouseId !== undefined ? { warehouseId: input.warehouseId } : {}),
      ...(input.responsibleUserId !== undefined
        ? { responsibleUserId: input.responsibleUserId }
        : {}),
      ...(input.photoId !== undefined ? { photoId: input.photoId } : {}),
      ...(input.purchaseDate !== undefined
        ? { purchaseDate: this.toDateOrNull(input.purchaseDate) }
        : {}),
      ...(input.purchasePrice !== undefined
        ? { purchasePrice: this.normalizePrice(input.purchasePrice) }
        : {}),
    };

    const asset = await this.assetsRepository.update(id, recordInput);

    await this.auditLogsService.create({
      action: 'inventory.asset.update',
      entityType: 'Asset',
      entityId: asset.id,
      userId: actor.id,
      changes: {
        ...(input.code !== undefined ? { code: asset.code } : {}),
        ...(input.name !== undefined ? { name: asset.name } : {}),
        ...(input.categoryId !== undefined ? { categoryId: asset.categoryId } : {}),
        ...(input.status !== undefined ? { status: asset.status } : {}),
        ...(input.warehouseId !== undefined ? { warehouseId: asset.warehouseId } : {}),
        ...(input.responsibleUserId !== undefined
          ? { responsibleUserId: asset.responsibleUserId }
          : {}),
        ...(input.purchaseDate !== undefined ? { purchaseDate: asset.purchaseDate } : {}),
        ...(input.purchasePrice !== undefined
          ? { purchasePrice: asset.purchasePrice?.toString() ?? null }
          : {}),
      },
    });

    return this.mapAsset(asset);
  }

  async remove(id: string, actor: IAuthenticatedUser): Promise<IAsset> {
    const existing = await this.assetsRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Asset not found');
    }

    const asset = await this.assetsRepository.softDelete(id);

    await this.auditLogsService.create({
      action: 'inventory.asset.delete',
      entityType: 'Asset',
      entityId: asset.id,
      userId: actor.id,
      changes: { code: asset.code, deleted: true },
    });

    return this.mapAsset(asset);
  }

  async transfer(
    id: string,
    input: ITransferAssetInput,
    actor: IAuthenticatedUser,
  ): Promise<IAssetTransfer> {
    const asset = await this.assetsRepository.findById(id);

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    if (asset.warehouseId === input.toWarehouseId) {
      throw new BadRequestException('Asset is already in the target warehouse');
    }

    const toWarehouseId = await this.assetsRepository.findActiveWarehouseId(
      input.toWarehouseId,
    );

    if (!toWarehouseId) {
      throw new BadRequestException('Target warehouse reference is invalid');
    }

    const transferInput: ICreateTransferRecordInput = {
      assetId: id,
      fromWarehouseId: asset.warehouseId,
      toWarehouseId,
      transferredById: actor.id,
      reason: this.normalizeOptionalText(input.reason),
    };

    const transfer = await this.assetsRepository.transfer(transferInput);

    await this.auditLogsService.create({
      action: 'inventory.asset.transfer',
      entityType: 'Asset',
      entityId: id,
      userId: actor.id,
      changes: {
        fromWarehouseId: transfer.fromWarehouseId,
        toWarehouseId: transfer.toWarehouseId,
        reason: transfer.reason,
      },
    });

    return this.mapTransfer(transfer);
  }

  async findTransfers(
    query: IAssetTransferListQuery,
  ): Promise<IPaginatedResponse<IAssetTransfer>> {
    const input: IListAssetTransfersInput = {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      assetId: query.assetId,
      warehouseId: query.warehouseId,
    };

    const { items, totalItems } = await this.assetsRepository.findTransfers(input);

    return {
      items: items.map((item) => this.mapTransfer(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / input.limit)),
    };
  }

  private toListInput(query: IAssetListQuery): IListAssetsInput {
    return {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      search: query.search?.trim() || undefined,
      status: query.status,
      warehouseId: query.warehouseId,
      categoryId: query.categoryId,
      responsibleUserId: query.responsibleUserId,
      sortBy: query.sortBy ?? ASSET_SORT_FIELDS.CREATED_AT,
      order: query.order ?? SORT_ORDERS.DESC,
    };
  }

  private async assertCodeAvailable(code: string, excludeId?: string): Promise<void> {
    const existing = await this.assetsRepository.findByCode(code, excludeId);

    if (existing) {
      throw new ConflictException('An asset with this code already exists');
    }
  }

  private async validateRelations(
    input: Partial<
      Pick<
        ICreateAssetInput & IUpdateAssetInput,
        'categoryId' | 'warehouseId' | 'responsibleUserId' | 'photoId'
      >
    >,
  ): Promise<void> {
    if (input.categoryId) {
      const count = await this.assetsRepository.countCategories([input.categoryId]);

      if (count !== 1) {
        throw new BadRequestException('Category reference is invalid');
      }
    }

    if (input.warehouseId) {
      const warehouseId = await this.assetsRepository.findActiveWarehouseId(
        input.warehouseId,
      );

      if (!warehouseId) {
        throw new BadRequestException('Warehouse reference is invalid');
      }
    }

    if (input.responsibleUserId) {
      const userId = await this.assetsRepository.findActiveUserId(input.responsibleUserId);

      if (!userId) {
        throw new BadRequestException('Responsible user reference is invalid');
      }
    }

    if (input.photoId) {
      const mediaCount = await this.assetsRepository.countActiveMedia(input.photoId);

      if (mediaCount !== 1) {
        throw new BadRequestException('Photo reference is invalid');
      }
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

  private toDateOrNull(value: string | null | undefined): Date | null | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (value === null) {
      return null;
    }

    const trimmed = value.trim();

    if (trimmed.length === 0) {
      return null;
    }

    const date = new Date(trimmed);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Purchase date is invalid');
    }

    return date;
  }

  private normalizePrice(
    value: string | number | null | undefined,
  ): string | null | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (value === null) {
      return null;
    }

    const normalizedValue =
      typeof value === 'number' ? String(value) : value.trim();

    if (normalizedValue.length === 0) {
      return null;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(normalizedValue)) {
      throw new BadRequestException(
        'Purchase price must be a valid number with at most 2 decimal places',
      );
    }

    const parsed = Number(normalizedValue);

    if (Number.isNaN(parsed) || parsed < 0) {
      throw new BadRequestException('Purchase price must be a valid non-negative number');
    }

    if (parsed > MAX_ASSET_PURCHASE_PRICE) {
      throw new BadRequestException('Purchase price exceeds the maximum allowed value');
    }

    return normalizedValue;
  }

  private mapUser(user: IInventoryUserRecord) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  }

  private mapWarehouse(warehouse: IWarehouseSummaryRecord) {
    return {
      id: warehouse.id,
      name: warehouse.name,
      code: warehouse.code,
    };
  }

  private mapAsset(asset: IAssetRecord): IAsset {
    return {
      id: asset.id,
      code: asset.code,
      name: asset.name,
      categoryId: asset.categoryId,
      category: {
        id: asset.category.id,
        name: asset.category.name,
      },
      status: asset.status,
      warehouseId: asset.warehouseId,
      warehouse: this.mapWarehouse(asset.warehouse),
      responsibleUserId: asset.responsibleUserId,
      responsibleUser: asset.responsibleUser ? this.mapUser(asset.responsibleUser) : null,
      photoId: asset.photoId,
      purchaseDate: asset.purchaseDate?.toISOString() ?? null,
      purchasePrice: asset.purchasePrice?.toString() ?? null,
      createdAt: asset.createdAt.toISOString(),
      updatedAt: asset.updatedAt.toISOString(),
    };
  }

  private mapTransfer(transfer: IAssetTransferRecord): IAssetTransfer {
    return {
      id: transfer.id,
      assetId: transfer.assetId,
      fromWarehouseId: transfer.fromWarehouseId,
      fromWarehouse: this.mapWarehouse(transfer.fromWarehouse),
      toWarehouseId: transfer.toWarehouseId,
      toWarehouse: this.mapWarehouse(transfer.toWarehouse),
      transferredById: transfer.transferredById,
      transferredBy: this.mapUser(transfer.transferredBy),
      reason: transfer.reason,
      transferredAt: transfer.transferredAt.toISOString(),
      createdAt: transfer.createdAt.toISOString(),
    };
  }
}
