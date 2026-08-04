import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  isSuperAdminRole,
  isSystemRole,
  normalizeRoleName,
  type ICreateRoleInput,
  type IPermission,
  type IRoleDetail,
  type IUpdateRoleInput,
} from '@jaryan/shared';

import { RolesRepository } from './roles.repository';
import { AuditLogsService } from '@/features/audit-logs/audit-logs.service';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

type RoleRecord = NonNullable<Awaited<ReturnType<RolesRepository['findById']>>>;

@Injectable()
export class RolesService {
  constructor(
    private readonly rolesRepository: RolesRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(): Promise<ReadonlyArray<IRoleDetail>> {
    const roles = await this.rolesRepository.findMany();
    return roles.map((role) => this.mapRoleDetail(role));
  }

  async findById(id: string): Promise<IRoleDetail> {
    const role = await this.rolesRepository.findById(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return this.mapRoleDetail(role);
  }

  async listPermissions(): Promise<ReadonlyArray<IPermission>> {
    return this.rolesRepository.listPermissions();
  }

  async create(input: ICreateRoleInput, actor: IAuthenticatedUser): Promise<IRoleDetail> {
    const name = normalizeRoleName(input.name);

    if (isSystemRole(name)) {
      throw new BadRequestException('Cannot create a role with a reserved system name');
    }

    const existing = await this.rolesRepository.findByName(name);

    if (existing) {
      throw new ConflictException('A role with this name already exists');
    }

    const permissionIds = await this.assertPermissionIds(input.permissionIds);

    const role = await this.rolesRepository.create({
      name,
      description: input.description.trim(),
      permissionIds,
    });

    await this.auditLogsService.create({
      action: 'roles.create',
      entityType: 'Role',
      entityId: role.id,
      userId: actor.id,
      changes: {
        name: role.name,
        description: role.description,
        permissionIds,
      },
    });

    return this.mapRoleDetail(role);
  }

  async update(
    id: string,
    input: IUpdateRoleInput,
    actor: IAuthenticatedUser,
  ): Promise<IRoleDetail> {
    const existing = await this.rolesRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Role not found');
    }

    if (isSuperAdminRole(existing.name)) {
      throw new BadRequestException('SUPER_ADMIN permissions cannot be modified');
    }

    if (input.description === undefined && input.permissionIds === undefined) {
      throw new BadRequestException('At least one field is required');
    }

    const permissionIds =
      input.permissionIds !== undefined
        ? await this.assertPermissionIds(input.permissionIds)
        : undefined;

    const role = await this.rolesRepository.update(id, {
      description: input.description?.trim(),
      permissionIds,
    });

    await this.auditLogsService.create({
      action: 'roles.update',
      entityType: 'Role',
      entityId: role.id,
      userId: actor.id,
      changes: {
        description: input.description,
        permissionIds,
      },
    });

    return this.mapRoleDetail(role);
  }

  async remove(id: string, actor: IAuthenticatedUser): Promise<IRoleDetail> {
    const existing = await this.rolesRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Role not found');
    }

    if (isSystemRole(existing.name)) {
      throw new BadRequestException('System roles cannot be deleted');
    }

    if (existing._count.users > 0) {
      throw new BadRequestException('Cannot delete a role that is assigned to users');
    }

    const role = await this.rolesRepository.delete(id);

    await this.auditLogsService.create({
      action: 'roles.delete',
      entityType: 'Role',
      entityId: role.id,
      userId: actor.id,
      changes: {
        name: role.name,
      },
    });

    return this.mapRoleDetail(role);
  }

  private async assertPermissionIds(
    permissionIds: ReadonlyArray<string>,
  ): Promise<ReadonlyArray<string>> {
    const uniqueIds = [...new Set(permissionIds)];
    const found = await this.rolesRepository.findPermissionsByIds(uniqueIds);

    if (found.length !== uniqueIds.length) {
      throw new BadRequestException('One or more permission references are invalid');
    }

    return uniqueIds;
  }

  private mapRoleDetail(role: RoleRecord): IRoleDetail {
    return {
      id: role.id,
      name: role.name,
      description: role.description,
      isSystem: isSystemRole(role.name),
      permissions: role.permissions.map((item) => ({
        id: item.permission.id,
        name: item.permission.name,
        description: item.permission.description,
      })),
      userCount: role._count.users,
      createdAt: role.createdAt.toISOString(),
      updatedAt: role.updatedAt.toISOString(),
    };
  }
}
