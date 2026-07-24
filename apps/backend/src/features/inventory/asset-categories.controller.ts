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

import { AssetCategoriesService } from './asset-categories.service';
import { CreateAssetCategoryDto } from './dto/create-asset-category.dto';
import { ListAssetCategoriesDto } from './dto/list-asset-categories.dto';
import { UpdateAssetCategoryDto } from './dto/update-asset-category.dto';
import {
  CurrentUser,
  RequirePermissions,
} from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('asset-categories')
export class AssetCategoriesController {
  constructor(private readonly assetCategoriesService: AssetCategoriesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.INVENTORY_READ)
  async findAll(@Query() query: ListAssetCategoriesDto) {
    const data = await this.assetCategoriesService.findAll({
      page: query.page,
      limit: query.limit,
      search: query.search,
      sortBy: query.sortBy,
      order: query.order,
    });

    return {
      message: 'Asset categories retrieved',
      data,
    };
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.INVENTORY_READ)
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.assetCategoriesService.findById(id);

    return {
      message: 'Asset category retrieved',
      data,
    };
  }

  @Post()
  @RequirePermissions(PERMISSIONS.INVENTORY_CREATE)
  async create(
    @Body() body: CreateAssetCategoryDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.assetCategoriesService.create(body, user);

    return {
      message: 'Asset category created',
      data,
    };
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.INVENTORY_UPDATE)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateAssetCategoryDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.assetCategoriesService.update(id, body, user);

    return {
      message: 'Asset category updated',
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
    const data = await this.assetCategoriesService.remove(id, user);

    return {
      message: 'Asset category deleted',
      data,
    };
  }
}
