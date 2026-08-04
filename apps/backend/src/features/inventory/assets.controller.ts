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

import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { ListAssetTransfersDto } from './dto/list-asset-transfers.dto';
import { ListAssetsDto } from './dto/list-assets.dto';
import { TransferAssetDto } from './dto/transfer-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { CheckAbility } from '@/shared/decorators/check-ability.decorator';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get('transfers')
  @CheckAbility({ action: 'read', subject: 'Asset' })
  async findTransfers(@Query() query: ListAssetTransfersDto) {
    const data = await this.assetsService.findTransfers({
      page: query.page,
      limit: query.limit,
      assetId: query.assetId,
      warehouseId: query.warehouseId,
    });

    return {
      message: 'Asset transfers retrieved',
      data,
    };
  }

  @Get()
  @CheckAbility({ action: 'read', subject: 'Asset' })
  async findAll(@Query() query: ListAssetsDto) {
    const data = await this.assetsService.findAll({
      page: query.page,
      limit: query.limit,
      search: query.search,
      status: query.status,
      warehouseId: query.warehouseId,
      categoryId: query.categoryId,
      responsibleUserId: query.responsibleUserId,
      sortBy: query.sortBy,
      order: query.order,
    });

    return {
      message: 'Assets retrieved',
      data,
    };
  }

  @Get(':id')
  @CheckAbility({ action: 'read', subject: 'Asset' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.assetsService.findById(id);

    return {
      message: 'Asset retrieved',
      data,
    };
  }

  @Post()
  @CheckAbility({ action: 'create', subject: 'Asset' })
  async create(
    @Body() body: CreateAssetDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.assetsService.create(body, user);

    return {
      message: 'Asset created',
      data,
    };
  }

  @Patch(':id')
  @CheckAbility({ action: 'update', subject: 'Asset' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateAssetDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.assetsService.update(id, body, user);

    return {
      message: 'Asset updated',
      data,
    };
  }

  @Post(':id/transfer')
  @CheckAbility({ action: 'manage', subject: 'Asset' })
  async transfer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: TransferAssetDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.assetsService.transfer(id, body, user);

    return {
      message: 'Asset transferred',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @CheckAbility({ action: 'delete', subject: 'Asset' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.assetsService.remove(id, user);

    return {
      message: 'Asset deleted',
      data,
    };
  }
}
