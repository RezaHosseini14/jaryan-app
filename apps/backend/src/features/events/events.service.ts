import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { ContentStatus } from '@prisma/client';

import {
  CONTENT_STATUSES,
  EVENT_SORT_FIELDS,
  SORT_ORDERS,
  generateSlug,
  normalizeMediaFilename,
  type ICreateEventInput,
  type IEvent,
  type IEventCategorySummary,
  type IEventListQuery,
  type IEventMediaSummary,
  type IEventTagSummary,
  type IEventUserSummary,
  type IPaginatedResponse,
  type IUpdateEventInput,
  type MediaType,
} from '@jaryan/shared';

import {
  EventsRepository,
  type ICreateEventRecordInput,
  type IListEventsInput,
  type IUpdateEventRecordInput,
} from './events.repository';

interface IEventUserRecord {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
}

interface IEventMediaRecord {
  readonly id: string;
  readonly filename: string;
  readonly originalName: string;
  readonly mimeType: string;
  readonly type: string;
  readonly path: string;
}

interface IEventCategoryLinkRecord {
  readonly category: {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
  };
}

interface IEventTagLinkRecord {
  readonly tag: {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
  };
}

interface IEventMediaLinkRecord {
  readonly sortOrder: number;
  readonly media: IEventMediaRecord;
}

interface IEventRecord {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly summary: string | null;
  readonly description: string | null;
  readonly location: string | null;
  readonly startDate: Date | null;
  readonly endDate: Date | null;
  readonly status: ContentStatus;
  readonly coverImageId: string | null;
  readonly coverImage: IEventMediaRecord | null;
  readonly organizerId: string | null;
  readonly organizer: IEventUserRecord | null;
  readonly createdById: string;
  readonly createdBy: IEventUserRecord;
  readonly updatedById: string | null;
  readonly updatedBy: IEventUserRecord | null;
  readonly categories: ReadonlyArray<IEventCategoryLinkRecord>;
  readonly tags: ReadonlyArray<IEventTagLinkRecord>;
  readonly media?: ReadonlyArray<IEventMediaLinkRecord>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

@Injectable()
export class EventsService {
  constructor(private readonly eventsRepository: EventsRepository) {}

  async findAll(query: IEventListQuery): Promise<IPaginatedResponse<IEvent>> {
    const input = this.toListInput(query);
    const { items, totalItems } = await this.eventsRepository.findMany(input);

    return {
      items: items.map((item) => this.mapEvent(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / input.limit)),
    };
  }

  async findPublic(query: IEventListQuery): Promise<IPaginatedResponse<IEvent>> {
    const input = this.toListInput(query, true);
    const { items, totalItems } = await this.eventsRepository.findMany(input);

    return {
      items: items.map((item) => this.mapEvent(item)),
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / input.limit)),
    };
  }

  async findById(id: string): Promise<IEvent> {
    const event = await this.eventsRepository.findById(id, { includeMedia: true });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.mapEvent(event);
  }

  async findPublicBySlug(slug: string): Promise<IEvent> {
    const event = await this.eventsRepository.findBySlug(slug, {
      includeMedia: true,
      publishedOnly: true,
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.mapEvent(event);
  }

  async create(input: ICreateEventInput, createdById: string): Promise<IEvent> {
    this.validateDates(input.startDate, input.endDate);
    await this.validateRelations(input);

    const slug = await this.resolveUniqueSlug(input.slug ?? generateSlug(input.title));

    const recordInput: ICreateEventRecordInput = {
      title: input.title.trim(),
      slug,
      summary: this.normalizeOptionalText(input.summary),
      description: this.normalizeOptionalText(input.description),
      location: this.normalizeOptionalText(input.location),
      startDate: this.toDateOrNull(input.startDate),
      endDate: this.toDateOrNull(input.endDate),
      coverImageId: input.coverImageId ?? null,
      organizerId: input.organizerId ?? null,
      createdById,
      categoryIds: input.categoryIds,
      tagIds: input.tagIds,
      mediaIds: input.mediaIds,
    };

    const event = await this.eventsRepository.create(recordInput);
    return this.mapEvent(event);
  }

  async update(id: string, input: IUpdateEventInput, updatedById: string): Promise<IEvent> {
    const existing = await this.eventsRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Event not found');
    }

    const nextStartDate =
      input.startDate !== undefined ? input.startDate : existing.startDate?.toISOString() ?? null;
    const nextEndDate =
      input.endDate !== undefined ? input.endDate : existing.endDate?.toISOString() ?? null;

    this.validateDates(nextStartDate, nextEndDate);
    await this.validateRelations(input);

    const slug =
      input.slug !== undefined
        ? await this.resolveUniqueSlug(input.slug, id)
        : undefined;

    const recordInput: IUpdateEventRecordInput = {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(slug !== undefined ? { slug } : {}),
      ...(input.summary !== undefined
        ? { summary: this.normalizeOptionalText(input.summary) }
        : {}),
      ...(input.description !== undefined
        ? { description: this.normalizeOptionalText(input.description) }
        : {}),
      ...(input.location !== undefined
        ? { location: this.normalizeOptionalText(input.location) }
        : {}),
      ...(input.startDate !== undefined ? { startDate: this.toDateOrNull(input.startDate) } : {}),
      ...(input.endDate !== undefined ? { endDate: this.toDateOrNull(input.endDate) } : {}),
      ...(input.coverImageId !== undefined ? { coverImageId: input.coverImageId } : {}),
      ...(input.organizerId !== undefined ? { organizerId: input.organizerId } : {}),
      ...(input.categoryIds !== undefined ? { categoryIds: input.categoryIds } : {}),
      ...(input.tagIds !== undefined ? { tagIds: input.tagIds } : {}),
      ...(input.mediaIds !== undefined ? { mediaIds: input.mediaIds } : {}),
      updatedById,
    };

    const event = await this.eventsRepository.update(id, recordInput);
    return this.mapEvent(event);
  }

  async publish(id: string, updatedById: string): Promise<IEvent> {
    return this.setStatus(id, CONTENT_STATUSES.PUBLISHED, updatedById);
  }

  async archive(id: string, updatedById: string): Promise<IEvent> {
    return this.setStatus(id, CONTENT_STATUSES.ARCHIVED, updatedById);
  }

  async remove(id: string, updatedById: string): Promise<IEvent> {
    const existing = await this.eventsRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Event not found');
    }

    const event = await this.eventsRepository.softDelete(id, updatedById);
    return this.mapEvent(event);
  }

  private async setStatus(
    id: string,
    status: ContentStatus,
    updatedById: string,
  ): Promise<IEvent> {
    const existing = await this.eventsRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Event not found');
    }

    const event = await this.eventsRepository.update(id, {
      status,
      updatedById,
    });

    return this.mapEvent(event);
  }

  private toListInput(query: IEventListQuery, publishedOnly = false): IListEventsInput {
    return {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      search: query.search?.trim() || undefined,
      status: query.status,
      from: query.from,
      to: query.to,
      sortBy: query.sortBy ?? EVENT_SORT_FIELDS.CREATED_AT,
      order: query.order ?? SORT_ORDERS.DESC,
      publishedOnly,
    };
  }

  private validateDates(
    startDate: string | null | undefined,
    endDate: string | null | undefined,
  ): void {
    if (!startDate || !endDate) {
      return;
    }

    if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
      throw new BadRequestException('End date must be on or after start date');
    }
  }

  private async validateRelations(
    input: Pick<
      ICreateEventInput & IUpdateEventInput,
      'coverImageId' | 'organizerId' | 'categoryIds' | 'tagIds' | 'mediaIds'
    >,
  ): Promise<void> {
    const mediaIds = new Set<string>();

    if (input.coverImageId) {
      mediaIds.add(input.coverImageId);
    }

    if (input.mediaIds) {
      for (const mediaId of input.mediaIds) {
        mediaIds.add(mediaId);
      }
    }

    if (mediaIds.size > 0) {
      const mediaRecords = await this.eventsRepository.findActiveMediaRecords([...mediaIds]);

      if (mediaRecords.length !== mediaIds.size) {
        throw new BadRequestException('One or more media references are invalid');
      }

      if (input.coverImageId) {
        const coverMedia = mediaRecords.find((record) => record.id === input.coverImageId);

        if (coverMedia && coverMedia.type !== 'image') {
          throw new BadRequestException('Cover image must be an image file');
        }
      }
    }

    if (input.categoryIds && input.categoryIds.length > 0) {
      const categoryCount = await this.eventsRepository.countCategories(input.categoryIds);

      if (categoryCount !== input.categoryIds.length) {
        throw new BadRequestException('One or more category references are invalid');
      }
    }

    if (input.tagIds && input.tagIds.length > 0) {
      const tagCount = await this.eventsRepository.countTags(input.tagIds);

      if (tagCount !== input.tagIds.length) {
        throw new BadRequestException('One or more tag references are invalid');
      }
    }

    if (input.organizerId) {
      const organizerId = await this.eventsRepository.findActiveUserId(input.organizerId);

      if (!organizerId) {
        throw new BadRequestException('Organizer reference is invalid');
      }
    }
  }

  private async resolveUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
    const normalizedBase = baseSlug.trim() || `event-${randomUUID().slice(0, 8)}`;
    let candidate = normalizedBase;
    let suffix = 2;

    while (await this.eventsRepository.existsBySlug(candidate, excludeId)) {
      candidate = `${normalizedBase}-${suffix}`;
      suffix += 1;
    }

    return candidate;
  }

  private normalizeOptionalText(value: string | null | undefined): string | null | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (value === null) {
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private toDateOrNull(value: string | null | undefined): Date | null | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (value === null) {
      return null;
    }

    return new Date(value);
  }

  private mapEvent(event: IEventRecord): IEvent {
    return {
      id: event.id,
      title: event.title,
      slug: event.slug,
      summary: event.summary,
      description: event.description,
      location: event.location,
      startDate: event.startDate?.toISOString() ?? null,
      endDate: event.endDate?.toISOString() ?? null,
      status: event.status,
      coverImageId: event.coverImageId,
      coverImage: event.coverImage ? this.mapMedia(event.coverImage) : null,
      organizerId: event.organizerId,
      organizer: event.organizer ? this.mapUser(event.organizer) : null,
      createdById: event.createdById,
      createdBy: this.mapUser(event.createdBy),
      updatedById: event.updatedById,
      updatedBy: event.updatedBy ? this.mapUser(event.updatedBy) : null,
      categories: event.categories.map((item) => this.mapCategory(item.category)),
      tags: event.tags.map((item) => this.mapTag(item.tag)),
      ...(event.media
        ? {
            media: event.media.map((item) =>
              this.mapMedia(item.media, item.sortOrder),
            ),
          }
        : {}),
      createdAt: event.createdAt.toISOString(),
      updatedAt: event.updatedAt.toISOString(),
    };
  }

  private mapUser(user: IEventUserRecord): IEventUserSummary {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  }

  private mapMedia(media: IEventMediaRecord, sortOrder?: number): IEventMediaSummary {
    return {
      id: media.id,
      filename: media.filename,
      originalName: normalizeMediaFilename(media.originalName),
      mimeType: media.mimeType,
      type: media.type as MediaType,
      path: media.path,
      ...(sortOrder !== undefined ? { sortOrder } : {}),
    };
  }

  private mapCategory(category: {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
  }): IEventCategorySummary {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
    };
  }

  private mapTag(tag: {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
  }): IEventTagSummary {
    return {
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
    };
  }
}
