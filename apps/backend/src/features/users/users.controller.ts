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

import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersDto } from './dto/list-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import {
  CurrentUser,
  RequirePermissions,
} from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('roles')
  @RequirePermissions(PERMISSIONS.USERS_READ)
  async listRoles() {
    const data = await this.usersService.listRoles();

    return {
      message: 'Roles retrieved',
      data,
    };
  }

  @Get()
  @RequirePermissions(PERMISSIONS.USERS_READ)
  async findAll(@Query() query: ListUsersDto) {
    const data = await this.usersService.findAll({
      page: query.page,
      limit: query.limit,
      search: query.search,
      roleId: query.roleId,
      isActive: query.isActive,
      sortBy: query.sortBy,
      order: query.order,
    });

    return {
      message: 'Users retrieved',
      data,
    };
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.USERS_READ)
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.usersService.findById(id);

    return {
      message: 'User retrieved',
      data,
    };
  }

  @Post()
  @RequirePermissions(PERMISSIONS.USERS_CREATE)
  async create(
    @Body() body: CreateUserDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.usersService.create(body, user);

    return {
      message: 'User created',
      data,
    };
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.USERS_UPDATE)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateUserDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.usersService.update(id, body, user);

    return {
      message: 'User updated',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(PERMISSIONS.USERS_DELETE)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.usersService.remove(id, user);

    return {
      message: 'User deleted',
      data,
    };
  }
}
