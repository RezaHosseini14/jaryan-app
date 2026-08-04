import { Module } from '@nestjs/common';

import { RolesController } from './roles.controller';
import { RolesRepository } from './roles.repository';
import { RolesService } from './roles.service';
import { AuditLogsModule } from '@/features/audit-logs/audit-logs.module';

@Module({
  imports: [AuditLogsModule],
  controllers: [RolesController],
  providers: [RolesService, RolesRepository],
  exports: [RolesService],
})
export class RolesModule {}
