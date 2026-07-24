import { Module } from '@nestjs/common';

import { AssetCategoriesController } from './asset-categories.controller';
import { AssetCategoriesRepository } from './asset-categories.repository';
import { AssetCategoriesService } from './asset-categories.service';
import { AssetsController } from './assets.controller';
import { AssetsRepository } from './assets.repository';
import { AssetsService } from './assets.service';
import { WarehousesController } from './warehouses.controller';
import { WarehousesRepository } from './warehouses.repository';
import { WarehousesService } from './warehouses.service';
import { AuditLogsModule } from '@/features/audit-logs/audit-logs.module';

@Module({
  imports: [AuditLogsModule],
  controllers: [WarehousesController, AssetCategoriesController, AssetsController],
  providers: [
    WarehousesService,
    WarehousesRepository,
    AssetCategoriesService,
    AssetCategoriesRepository,
    AssetsService,
    AssetsRepository,
  ],
  exports: [WarehousesService, AssetCategoriesService, AssetsService],
})
export class InventoryModule {}
