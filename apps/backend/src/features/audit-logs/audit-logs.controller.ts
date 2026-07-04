import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';

import { PERMISSIONS } from '@jaryan/shared';

import { AuditLogsService } from './audit-logs.service';
import { ListAuditLogsDto } from './dto/list-audit-logs.dto';
import { RequirePermissions } from '@/shared/decorators/auth.decorators';

@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.AUDIT_READ)
  async findAll(@Query() query: ListAuditLogsDto) {
    const data = await this.auditLogsService.findAll({
      page: query.page,
      limit: query.limit,
      action: query.action,
      entityType: query.entityType,
      userId: query.userId,
      search: query.search,
      from: query.from,
      to: query.to,
    });

    return {
      message: 'Audit logs retrieved',
      data,
    };
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.AUDIT_READ)
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.auditLogsService.findById(id);

    return {
      message: 'Audit log retrieved',
      data,
    };
  }
}
