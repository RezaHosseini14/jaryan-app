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
} from '@nestjs/common';

import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolesService } from './roles.service';
import { CheckAbility } from '@/shared/decorators/check-ability.decorator';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller()
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get('permissions')
  @CheckAbility({ action: 'manageRoles', subject: 'User' })
  async listPermissions() {
    const data = await this.rolesService.listPermissions();

    return {
      message: 'Permissions retrieved',
      data,
    };
  }

  @Get('roles')
  @CheckAbility({ action: 'manageRoles', subject: 'User' })
  async findAll() {
    const data = await this.rolesService.findAll();

    return {
      message: 'Roles retrieved',
      data,
    };
  }

  @Get('roles/:id')
  @CheckAbility({ action: 'manageRoles', subject: 'User' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.rolesService.findById(id);

    return {
      message: 'Role retrieved',
      data,
    };
  }

  @Post('roles')
  @CheckAbility({ action: 'manageRoles', subject: 'User' })
  async create(
    @Body() body: CreateRoleDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.rolesService.create(body, user);

    return {
      message: 'Role created',
      data,
    };
  }

  @Patch('roles/:id')
  @CheckAbility({ action: 'manageRoles', subject: 'User' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateRoleDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.rolesService.update(id, body, user);

    return {
      message: 'Role updated',
      data,
    };
  }

  @Delete('roles/:id')
  @HttpCode(HttpStatus.OK)
  @CheckAbility({ action: 'manageRoles', subject: 'User' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.rolesService.remove(id, user);

    return {
      message: 'Role deleted',
      data,
    };
  }
}
