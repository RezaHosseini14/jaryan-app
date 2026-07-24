import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { PERMISSIONS } from '@jaryan/shared';

import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { ListWarehousesDto } from './dto/list-warehouses.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';
import { WarehousesService } from './warehouses.service';
import {
  CurrentUser,
  RequirePermissions,
} from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('warehouses')
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.INVENTORY_READ)
  async findAll(@Query() query: ListWarehousesDto) {
    const data = await this.warehousesService.findAll({
      page: query.page,
      limit: query.limit,
      search: query.search,
      isActive: query.isActive,
      sortBy: query.sortBy,
      order: query.order,
    });

    return {
      message: 'Warehouses retrieved',
      data,
    };
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.INVENTORY_READ)
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.warehousesService.findById(id);

    return {
      message: 'Warehouse retrieved',
      data,
    };
  }

  @Post()
  @RequirePermissions(PERMISSIONS.INVENTORY_CREATE)
  async create(
    @Body() body: CreateWarehouseDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.warehousesService.create(body, user);

    return {
      message: 'Warehouse created',
      data,
    };
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.INVENTORY_UPDATE)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateWarehouseDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.warehousesService.update(id, body, user);

    return {
      message: 'Warehouse updated',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.INVENTORY_DELETE)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.warehousesService.remove(id, user);

    return {
      message: 'Warehouse deleted',
      data,
    };
  }
}
