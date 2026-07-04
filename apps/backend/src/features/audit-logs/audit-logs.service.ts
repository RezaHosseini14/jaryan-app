import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import type { IAuditLog, IPaginatedResponse } from '@jaryan/shared';

import {
  AuditLogsRepository,
  type ICreateAuditLogInput,
  type IListAuditLogsInput,
} from './audit-logs.repository';

@Injectable()
export class AuditLogsService {
  constructor(private readonly auditLogsRepository: AuditLogsRepository) {}

  async create(input: ICreateAuditLogInput): Promise<IAuditLog> {
    const auditLog = await this.auditLogsRepository.create(input);
    return this.mapAuditLog(auditLog);
  }

  async findAll(input: IListAuditLogsInput): Promise<IPaginatedResponse<IAuditLog>> {
    const { items, totalItems } = await this.auditLogsRepository.findMany(input);
    const totalPages = Math.max(1, Math.ceil(totalItems / input.limit));

    return {
      items: items.map((item) => this.mapAuditLog(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages,
    };
  }

  async findById(id: string): Promise<IAuditLog> {
    const auditLog = await this.auditLogsRepository.findById(id);

    if (!auditLog) {
      throw new NotFoundException('Audit log not found');
    }

    return this.mapAuditLog(auditLog);
  }

  private mapAuditLog(auditLog: {
    readonly id: string;
    readonly action: string;
    readonly entityType: string;
    readonly entityId: string;
    readonly userId: string | null;
    readonly changes: Prisma.JsonValue;
    readonly ipAddress: string | null;
    readonly createdAt: Date;
    readonly user: {
      readonly id: string;
      readonly email: string;
      readonly firstName: string;
      readonly lastName: string;
    } | null;
  }): IAuditLog {
    return {
      id: auditLog.id,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      userId: auditLog.userId,
      changes: this.mapChanges(auditLog.changes),
      ipAddress: auditLog.ipAddress,
      createdAt: auditLog.createdAt.toISOString(),
      user: auditLog.user
        ? {
            id: auditLog.user.id,
            email: auditLog.user.email,
            firstName: auditLog.user.firstName,
            lastName: auditLog.user.lastName,
          }
        : null,
    };
  }

  private mapChanges(changes: Prisma.JsonValue): Record<string, unknown> | null {
    if (changes === null || changes === undefined) {
      return null;
    }

    if (typeof changes !== 'object' || Array.isArray(changes)) {
      return { value: changes };
    }

    return changes as Record<string, unknown>;
  }
}
