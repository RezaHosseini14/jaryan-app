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

import { CreateEventDto } from './dto/create-event.dto';
import { ListEventsDto } from './dto/list-events.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventsService } from './events.service';
import { CheckAbility } from '@/shared/decorators/check-ability.decorator';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import { Public } from '@/shared/decorators/public.decorator';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('public')
  @Public()
  async findPublic(@Query() query: ListEventsDto) {
    const data = await this.eventsService.findPublic({
      page: query.page,
      limit: query.limit,
      search: query.search,
      from: query.from,
      to: query.to,
      sortBy: query.sortBy,
      order: query.order,
    });

    return {
      message: 'Public events retrieved',
      data,
    };
  }

  @Get('public/:slug')
  @Public()
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.eventsService.findPublicBySlug(slug);

    return {
      message: 'Public event retrieved',
      data,
    };
  }

  @Get()
  @CheckAbility({ action: 'read', subject: 'Event' })
  async findAll(@Query() query: ListEventsDto) {
    const data = await this.eventsService.findAll({
      page: query.page,
      limit: query.limit,
      search: query.search,
      status: query.status,
      from: query.from,
      to: query.to,
      sortBy: query.sortBy,
      order: query.order,
    });

    return {
      message: 'Events retrieved',
      data,
    };
  }

  @Get(':id')
  @CheckAbility({ action: 'read', subject: 'Event' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.eventsService.findById(id);

    return {
      message: 'Event retrieved',
      data,
    };
  }

  @Post()
  @CheckAbility({ action: 'create', subject: 'Event' })
  async create(
    @Body() body: CreateEventDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.eventsService.create(body, user.id);

    return {
      message: 'Event created',
      data,
    };
  }

  @Patch(':id')
  @CheckAbility({ action: 'update', subject: 'Event' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateEventDto,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.eventsService.update(id, body, user.id);

    return {
      message: 'Event updated',
      data,
    };
  }

  @Post(':id/publish')
  @CheckAbility({ action: 'publish', subject: 'Event' })
  async publish(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.eventsService.publish(id, user.id);

    return {
      message: 'Event published',
      data,
    };
  }

  @Post(':id/archive')
  @CheckAbility({ action: 'publish', subject: 'Event' })
  async archive(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.eventsService.archive(id, user.id);

    return {
      message: 'Event archived',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @CheckAbility({ action: 'delete', subject: 'Event' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.eventsService.remove(id, user.id);

    return {
      message: 'Event deleted',
      data,
    };
  }
}
