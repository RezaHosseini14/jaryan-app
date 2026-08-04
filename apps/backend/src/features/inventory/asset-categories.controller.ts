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

import { AssetCategoriesService } from './asset-categories.service';
import { CreateAssetCategoryDto } from './dto/create-asset-category.dto';
import { ListAssetCategoriesDto } from './dto/list-asset-categories.dto';
import { UpdateAssetCategoryDto } from './dto/update-asset-category.dto';
import { CheckAbility } from '@/shared/decorators/check-ability.decorator';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('asset-categories')
export class AssetCategoriesController {
  constructor(private readonly assetCategoriesService: AssetCategoriesService) {}

  @Get()
  @CheckAbility({ action: 'read', subject: 'AssetCategory' })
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
  @CheckAbility({ action: 'read', subject: 'AssetCategory' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.assetCategoriesService.findById(id);

    return {
      message: 'Asset category retrieved',
      data,
    };
  }

  @Post()
  @CheckAbility({ action: 'create', subject: 'AssetCategory' })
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
  @CheckAbility({ action: 'update', subject: 'AssetCategory' })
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
  @CheckAbility({ action: 'delete', subject: 'AssetCategory' })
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
