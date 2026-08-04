import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as argon2 from 'argon2';

import {
  createAppAbility,
  isSuperAdminRole,
  SORT_ORDERS,
  USER_SORT_FIELDS,
  type ICreateUserInput,
  type IPaginatedResponse,
  type IRole,
  type IUpdateUserInput,
  type IUser,
  type IUserListQuery,
} from '@jaryan/shared';

import {
  UsersRepository,
  type ICreateUserRecordInput,
  type IListUsersInput,
  type IUpdateUserRecordInput,
} from './users.repository';
import { AccessTokenRevocationService } from '@/features/auth/access-token-revocation.service';
import { AuditLogsService } from '@/features/audit-logs/audit-logs.service';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

interface IUserRoleRecord {
  readonly id: string;
  readonly name: string;
}

interface IUserRecord {
  readonly id: string;
  readonly email: string;
  readonly passwordHash: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly roleId: string;
  readonly role: IUserRoleRecord;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly auditLogsService: AuditLogsService,
    private readonly accessTokenRevocationService: AccessTokenRevocationService,
  ) {}

  async findAll(query: IUserListQuery): Promise<IPaginatedResponse<IUser>> {
    const input = this.toListInput(query);
    const { items, totalItems } = await this.usersRepository.findMany(input);

    return {
      items: items.map((item) => this.mapUser(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / input.limit)),
    };
  }

  async findById(id: string): Promise<IUser> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapUser(user);
  }

  async listRoles(): Promise<ReadonlyArray<IRole>> {
    const roles = await this.usersRepository.listRoles();

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
    }));
  }

  async create(input: ICreateUserInput, actor: IAuthenticatedUser): Promise<IUser> {
    this.assertCanManageRoles(actor, input.roleId !== undefined);

    const email = input.email.trim().toLowerCase();
    await this.assertEmailAvailable(email);

    const role = await this.resolveRole(input.roleId);
    this.assertCanAssignRole(actor, role.name);
    const passwordHash = await this.hashPassword(input.password);

    const recordInput: ICreateUserRecordInput = {
      email,
      passwordHash,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      roleId: role.id,
      isActive: input.isActive ?? true,
    };

    const user = await this.usersRepository.create(recordInput);

    await this.auditLogsService.create({
      action: 'users.create',
      entityType: 'User',
      entityId: user.id,
      userId: actor.id,
      changes: {
        email: user.email,
        roleId: user.roleId,
        isActive: user.isActive,
      },
    });

    return this.mapUser(user);
  }

  async update(
    id: string,
    input: IUpdateUserInput,
    actor: IAuthenticatedUser,
  ): Promise<IUser> {
    const existing = await this.usersRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('User not found');
    }

    const isSelf = actor.id === id;
    const isRoleChanging = input.roleId !== undefined && input.roleId !== existing.roleId;
    const isDeactivating =
      input.isActive !== undefined && input.isActive === false && existing.isActive;

    if (isSelf && isRoleChanging) {
      throw new BadRequestException('You cannot change your own role');
    }

    if (isSelf && isDeactivating) {
      throw new BadRequestException('You cannot deactivate your own account');
    }

    if (isRoleChanging) {
      this.assertCanManageRoles(actor, true);
    }

    let nextRole = existing.role;

    if (input.roleId !== undefined) {
      nextRole = await this.resolveRole(input.roleId);
      this.assertCanAssignRole(actor, nextRole.name);
    }

    if (isSuperAdminRole(existing.role.name) && !isSuperAdminRole(actor.role)) {
      if (isRoleChanging || isDeactivating) {
        throw new ForbiddenException('Only super admins can modify super admin accounts');
      }
    }

    if (
      isSuperAdminRole(existing.role.name) &&
      (isRoleChanging || isDeactivating)
    ) {
      await this.assertNotLastSuperAdmin(id);
    }

    let email = existing.email;
    const isEmailChanging =
      input.email !== undefined && input.email.trim().toLowerCase() !== existing.email;
    const isPasswordChanging = Boolean(input.password);

    if (isSelf && (isEmailChanging || isPasswordChanging)) {
      await this.assertCurrentPassword(existing.passwordHash, input.currentPassword);
    }

    if (input.email !== undefined) {
      email = input.email.trim().toLowerCase();
      await this.assertEmailAvailable(email, id);
    }

    const passwordHash = input.password
      ? await this.hashPassword(input.password)
      : undefined;

    const recordInput: IUpdateUserRecordInput = {
      ...(input.email !== undefined ? { email } : {}),
      ...(passwordHash !== undefined ? { passwordHash } : {}),
      ...(input.firstName !== undefined ? { firstName: input.firstName.trim() } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName.trim() } : {}),
      ...(input.roleId !== undefined ? { roleId: nextRole.id } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    };

    const user = await this.usersRepository.update(id, recordInput);

    if (input.password || isDeactivating || isRoleChanging) {
      await this.usersRepository.revokeRefreshTokens(id);
      this.accessTokenRevocationService.revokeUserSessions(id);
    }

    await this.auditLogsService.create({
      action: 'users.update',
      entityType: 'User',
      entityId: user.id,
      userId: actor.id,
      changes: {
        ...(input.email !== undefined ? { email: user.email } : {}),
        ...(input.firstName !== undefined ? { firstName: user.firstName } : {}),
        ...(input.lastName !== undefined ? { lastName: user.lastName } : {}),
        ...(input.roleId !== undefined ? { roleId: user.roleId } : {}),
        ...(input.isActive !== undefined ? { isActive: user.isActive } : {}),
        ...(input.password ? { passwordChanged: true } : {}),
      },
    });

    return this.mapUser(user);
  }

  async remove(id: string, actor: IAuthenticatedUser): Promise<IUser> {
    if (actor.id === id) {
      throw new BadRequestException('You cannot delete your own account');
    }

    const existing = await this.usersRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('User not found');
    }

    if (isSuperAdminRole(existing.role.name) && !isSuperAdminRole(actor.role)) {
      throw new ForbiddenException('Only super admins can delete super admin accounts');
    }

    if (isSuperAdminRole(existing.role.name)) {
      await this.assertNotLastSuperAdmin(id);
    }

    const user = await this.usersRepository.softDelete(id);
    this.accessTokenRevocationService.revokeUserSessions(id);

    await this.auditLogsService.create({
      action: 'users.delete',
      entityType: 'User',
      entityId: user.id,
      userId: actor.id,
      changes: {
        email: user.email,
        deleted: true,
      },
    });

    return this.mapUser(user);
  }

  private toListInput(query: IUserListQuery): IListUsersInput {
    return {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      search: query.search?.trim() || undefined,
      roleId: query.roleId,
      isActive: query.isActive,
      sortBy: query.sortBy ?? USER_SORT_FIELDS.CREATED_AT,
      order: query.order ?? SORT_ORDERS.DESC,
    };
  }

  private assertCanManageRoles(actor: IAuthenticatedUser, isChangingRole: boolean): void {
    if (!isChangingRole) {
      return;
    }

    if (!createAppAbility(actor).can('manageRoles', 'User')) {
      throw new ForbiddenException('You are not allowed to manage user roles');
    }
  }

  private assertCanAssignRole(actor: IAuthenticatedUser, roleName: string): void {
    if (isSuperAdminRole(roleName) && !isSuperAdminRole(actor.role)) {
      throw new ForbiddenException('Only super admins can assign the SUPER_ADMIN role');
    }
  }

  private async assertCurrentPassword(
    passwordHash: string,
    currentPassword: string | undefined,
  ): Promise<void> {
    if (!currentPassword) {
      throw new BadRequestException(
        'Current password is required to change email or password',
      );
    }

    const isValid = await argon2.verify(passwordHash, currentPassword);

    if (!isValid) {
      throw new ForbiddenException('Current password is incorrect');
    }
  }

  private async assertEmailAvailable(email: string, excludeId?: string): Promise<void> {
    const existing = await this.usersRepository.findByEmail(email, excludeId);

    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }
  }

  private async resolveRole(roleId: string): Promise<IUserRoleRecord> {
    const role = await this.usersRepository.findRoleById(roleId);

    if (!role) {
      throw new BadRequestException('Role reference is invalid');
    }

    return role;
  }

  private async assertNotLastSuperAdmin(userId: string): Promise<void> {
    const remainingSuperAdmins = await this.usersRepository.countActiveSuperAdmins(userId);

    if (remainingSuperAdmins === 0) {
      throw new BadRequestException('Cannot modify or remove the last active super admin');
    }
  }

  private async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  private mapUser(user: IUserRecord): IUser {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roleId: user.roleId,
      role: {
        id: user.role.id,
        name: user.role.name,
      },
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
