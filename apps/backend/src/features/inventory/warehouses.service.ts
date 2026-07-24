import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  SORT_ORDERS,
  WAREHOUSE_SORT_FIELDS,
  type ICreateWarehouseInput,
  type IPaginatedResponse,
  type IUpdateWarehouseInput,
  type IWarehouse,
  type IWarehouseListQuery,
} from '@jaryan/shared';

import {
  WarehousesRepository,
  type ICreateWarehouseRecordInput,
  type IListWarehousesInput,
  type IUpdateWarehouseRecordInput,
} from './warehouses.repository';
import { AuditLogsService } from '@/features/audit-logs/audit-logs.service';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

interface IWarehouseUserRecord {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
}

interface IWarehouseRecord {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly address: string | null;
  readonly description: string | null;
  readonly managerId: string | null;
  readonly manager: IWarehouseUserRecord | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly _count?: {
    readonly assets: number;
  };
}

@Injectable()
export class WarehousesService {
  constructor(
    private readonly warehousesRepository: WarehousesRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(query: IWarehouseListQuery): Promise<IPaginatedResponse<IWarehouse>> {
    const input = this.toListInput(query);
    const { items, totalItems } = await this.warehousesRepository.findMany(input);

    return {
      items: items.map((item) => this.mapWarehouse(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / input.limit)),
    };
  }

  async findById(id: string): Promise<IWarehouse> {
    const warehouse = await this.warehousesRepository.findById(id);

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return this.mapWarehouse(warehouse);
  }

  async create(input: ICreateWarehouseInput, actor: IAuthenticatedUser): Promise<IWarehouse> {
    const code = input.code.trim().toUpperCase();
    await this.assertCodeAvailable(code);

    if (input.managerId) {
      await this.assertValidManager(input.managerId);
    }

    const recordInput: ICreateWarehouseRecordInput = {
      name: input.name.trim(),
      code,
      address: this.normalizeOptionalText(input.address),
      description: this.normalizeOptionalText(input.description),
      managerId: input.managerId ?? null,
      isActive: input.isActive ?? true,
    };

    const warehouse = await this.warehousesRepository.create(recordInput);

    await this.auditLogsService.create({
      action: 'inventory.warehouse.create',
      entityType: 'Warehouse',
      entityId: warehouse.id,
      userId: actor.id,
      changes: { code: warehouse.code, name: warehouse.name },
    });

    return this.mapWarehouse(warehouse);
  }

  async update(
    id: string,
    input: IUpdateWarehouseInput,
    actor: IAuthenticatedUser,
  ): Promise<IWarehouse> {
    const existing = await this.warehousesRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Warehouse not found');
    }

    if (input.code !== undefined) {
      await this.assertCodeAvailable(input.code.trim().toUpperCase(), id);
    }

    if (input.managerId) {
      await this.assertValidManager(input.managerId);
    }

    const recordInput: IUpdateWarehouseRecordInput = {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.code !== undefined ? { code: input.code.trim().toUpperCase() } : {}),
      ...(input.address !== undefined
        ? { address: this.normalizeOptionalText(input.address) }
        : {}),
      ...(input.description !== undefined
        ? { description: this.normalizeOptionalText(input.description) }
        : {}),
      ...(input.managerId !== undefined ? { managerId: input.managerId } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    };

    const warehouse = await this.warehousesRepository.update(id, recordInput);

    await this.auditLogsService.create({
      action: 'inventory.warehouse.update',
      entityType: 'Warehouse',
      entityId: warehouse.id,
      userId: actor.id,
      changes: {
        ...(input.name !== undefined ? { name: warehouse.name } : {}),
        ...(input.code !== undefined ? { code: warehouse.code } : {}),
        ...(input.address !== undefined ? { address: warehouse.address } : {}),
        ...(input.description !== undefined ? { description: warehouse.description } : {}),
        ...(input.managerId !== undefined ? { managerId: warehouse.managerId } : {}),
        ...(input.isActive !== undefined ? { isActive: warehouse.isActive } : {}),
      },
    });

    return this.mapWarehouse(warehouse);
  }

  async remove(id: string, actor: IAuthenticatedUser): Promise<IWarehouse> {
    const existing = await this.warehousesRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Warehouse not found');
    }

    const assetCount = await this.warehousesRepository.countActiveAssets(id);

    if (assetCount > 0) {
      throw new BadRequestException('Cannot delete warehouse with active assets');
    }

    const warehouse = await this.warehousesRepository.softDelete(id);

    await this.auditLogsService.create({
      action: 'inventory.warehouse.delete',
      entityType: 'Warehouse',
      entityId: warehouse.id,
      userId: actor.id,
      changes: { code: warehouse.code, deleted: true },
    });

    return this.mapWarehouse(warehouse);
  }

  private toListInput(query: IWarehouseListQuery): IListWarehousesInput {
    return {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      search: query.search?.trim() || undefined,
      isActive: query.isActive,
      sortBy: query.sortBy ?? WAREHOUSE_SORT_FIELDS.CREATED_AT,
      order: query.order ?? SORT_ORDERS.DESC,
    };
  }

  private async assertCodeAvailable(code: string, excludeId?: string): Promise<void> {
    const existing = await this.warehousesRepository.findByCode(code, excludeId);

    if (existing) {
      throw new ConflictException('A warehouse with this code already exists');
    }
  }

  private async assertValidManager(managerId: string): Promise<void> {
    const userId = await this.warehousesRepository.findActiveUserId(managerId);

    if (!userId) {
      throw new BadRequestException('Manager reference is invalid');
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

  private mapWarehouse(warehouse: IWarehouseRecord): IWarehouse {
    return {
      id: warehouse.id,
      name: warehouse.name,
      code: warehouse.code,
      address: warehouse.address,
      description: warehouse.description,
      managerId: warehouse.managerId,
      manager: warehouse.manager
        ? {
            id: warehouse.manager.id,
            email: warehouse.manager.email,
            firstName: warehouse.manager.firstName,
            lastName: warehouse.manager.lastName,
          }
        : null,
      isActive: warehouse.isActive,
      ...(warehouse._count ? { assetCount: warehouse._count.assets } : {}),
      createdAt: warehouse.createdAt.toISOString(),
      updatedAt: warehouse.updatedAt.toISOString(),
    };
  }
}
