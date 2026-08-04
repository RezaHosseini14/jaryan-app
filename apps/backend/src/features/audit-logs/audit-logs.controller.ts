import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';

import { AuditLogsService } from './audit-logs.service';
import { ListAuditLogsDto } from './dto/list-audit-logs.dto';
import { CheckAbility } from '@/shared/decorators/check-ability.decorator';

@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @CheckAbility({ action: 'read', subject: 'AuditLog' })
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
  @CheckAbility({ action: 'read', subject: 'AuditLog' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.auditLogsService.findById(id);

    return {
      message: 'Audit log retrieved',
      data,
    };
  }
}
