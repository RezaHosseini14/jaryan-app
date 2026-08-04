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

import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersDto } from './dto/list-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { CheckAbility } from '@/shared/decorators/check-ability.decorator';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('roles')
  @CheckAbility({ action: 'read', subject: 'User' })
  async listRoles() {
    const data = await this.usersService.listRoles();

    return {
      message: 'Roles retrieved',
      data,
    };
  }

  @Get()
  @CheckAbility({ action: 'read', subject: 'User' })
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
  @CheckAbility({ action: 'read', subject: 'User' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.usersService.findById(id);

    return {
      message: 'User retrieved',
      data,
    };
  }

  @Post()
  @CheckAbility({ action: 'create', subject: 'User' })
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
  @CheckAbility({ action: 'update', subject: 'User', field: 'id', param: 'id' })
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
  @CheckAbility({ action: 'delete', subject: 'User' })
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
