import { Injectable } from '@nestjs/common';
import type { ContentStatus, Prisma } from '@prisma/client';

import {
  EVENT_SORT_FIELDS,
  SORT_ORDERS,
  type EventSortField,
  type SortOrder,
} from '@jaryan/shared';

import { PrismaService } from '@/shared/prisma/prisma.service';

export interface IListEventsInput {
  readonly page: number;
  readonly limit: number;
  readonly search?: string;
  readonly status?: ContentStatus;
  readonly from?: string;
  readonly to?: string;
  readonly sortBy?: EventSortField;
  readonly order?: SortOrder;
  readonly publishedOnly?: boolean;
}

export interface ICreateEventRecordInput {
  readonly title: string;
  readonly slug: string;
  readonly summary?: string | null;
  readonly description?: string | null;
  readonly location?: string | null;
  readonly startDate?: Date | null;
  readonly endDate?: Date | null;
  readonly coverImageId?: string | null;
  readonly organizerId?: string | null;
  readonly createdById: string;
  readonly categoryIds?: ReadonlyArray<string>;
  readonly tagIds?: ReadonlyArray<string>;
  readonly mediaIds?: ReadonlyArray<string>;
}

export interface IUpdateEventRecordInput {
  readonly title?: string;
  readonly slug?: string;
  readonly summary?: string | null;
  readonly description?: string | null;
  readonly location?: string | null;
  readonly startDate?: Date | null;
  readonly endDate?: Date | null;
  readonly coverImageId?: string | null;
  readonly organizerId?: string | null;
  readonly updatedById: string;
  readonly status?: ContentStatus;
  readonly categoryIds?: ReadonlyArray<string>;
  readonly tagIds?: ReadonlyArray<string>;
  readonly mediaIds?: ReadonlyArray<string>;
}

const EVENT_USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
} as const;

const EVENT_MEDIA_SELECT = {
  id: true,
  filename: true,
  originalName: true,
  mimeType: true,
  type: true,
  path: true,
} as const;

const EVENT_CATEGORY_SELECT = {
  id: true,
  name: true,
  slug: true,
} as const;

const EVENT_TAG_SELECT = {
  id: true,
  name: true,
  slug: true,
} as const;

const EVENT_LIST_INCLUDE = {
  coverImage: {
    select: EVENT_MEDIA_SELECT,
  },
  organizer: {
    select: EVENT_USER_SELECT,
  },
  createdBy: {
    select: EVENT_USER_SELECT,
  },
  updatedBy: {
    select: EVENT_USER_SELECT,
  },
  categories: {
    include: {
      category: {
        select: EVENT_CATEGORY_SELECT,
      },
    },
  },
  tags: {
    include: {
      tag: {
        select: EVENT_TAG_SELECT,
      },
    },
  },
} as const;

const EVENT_DETAIL_INCLUDE = {
  ...EVENT_LIST_INCLUDE,
  media: {
    where: {
      media: {
        deletedAt: null,
      },
    },
    orderBy: {
      sortOrder: 'asc' as const,
    },
    include: {
      media: {
        select: EVENT_MEDIA_SELECT,
      },
    },
  },
} as const;

@Injectable()
export class EventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(input: IListEventsInput) {
    const where = this.buildWhere(input);
    const skip = (input.page - 1) * input.limit;
    const orderBy = this.buildOrderBy(input.sortBy, input.order);

    const [items, totalItems] = await Promise.all([
      this.prisma.event.findMany({
        where,
        include: EVENT_LIST_INCLUDE,
        orderBy,
        skip,
        take: input.limit,
      }),
      this.prisma.event.count({ where }),
    ]);

    return { items, totalItems };
  }

  async findById(id: string, options?: { readonly includeMedia?: boolean }) {
    return this.prisma.event.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: options?.includeMedia ? EVENT_DETAIL_INCLUDE : EVENT_LIST_INCLUDE,
    });
  }

  async findBySlug(
    slug: string,
    options?: { readonly includeMedia?: boolean; readonly publishedOnly?: boolean },
  ) {
    return this.prisma.event.findFirst({
      where: {
        slug,
        deletedAt: null,
        ...(options?.publishedOnly ? { status: 'published' } : {}),
      },
      include: options?.includeMedia ? EVENT_DETAIL_INCLUDE : EVENT_LIST_INCLUDE,
    });
  }

  async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
    const event = await this.prisma.event.findFirst({
      where: {
        slug,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    return event !== null;
  }

  async create(input: ICreateEventRecordInput) {
    return this.prisma.event.create({
      data: {
        title: input.title,
        slug: input.slug,
        summary: input.summary ?? null,
        description: input.description ?? null,
        location: input.location ?? null,
        startDate: input.startDate ?? null,
        endDate: input.endDate ?? null,
        coverImageId: input.coverImageId ?? null,
        organizerId: input.organizerId ?? null,
        createdById: input.createdById,
        status: 'draft',
        categories: input.categoryIds
          ? {
              create: input.categoryIds.map((categoryId) => ({ categoryId })),
            }
          : undefined,
        tags: input.tagIds
          ? {
              create: input.tagIds.map((tagId) => ({ tagId })),
            }
          : undefined,
        media: input.mediaIds
          ? {
              create: input.mediaIds.map((mediaId, index) => ({
                mediaId,
                sortOrder: index,
              })),
            }
          : undefined,
      },
      include: EVENT_DETAIL_INCLUDE,
    });
  }

  async update(id: string, input: IUpdateEventRecordInput) {
    return this.prisma.$transaction(async (transaction) => {
      if (input.categoryIds !== undefined) {
        await transaction.eventCategory.deleteMany({ where: { eventId: id } });

        if (input.categoryIds.length > 0) {
          await transaction.eventCategory.createMany({
            data: input.categoryIds.map((categoryId) => ({
              eventId: id,
              categoryId,
            })),
          });
        }
      }

      if (input.tagIds !== undefined) {
        await transaction.eventTag.deleteMany({ where: { eventId: id } });

        if (input.tagIds.length > 0) {
          await transaction.eventTag.createMany({
            data: input.tagIds.map((tagId) => ({
              eventId: id,
              tagId,
            })),
          });
        }
      }

      if (input.mediaIds !== undefined) {
        await transaction.eventMedia.deleteMany({ where: { eventId: id } });

        if (input.mediaIds.length > 0) {
          await transaction.eventMedia.createMany({
            data: input.mediaIds.map((mediaId, index) => ({
              eventId: id,
              mediaId,
              sortOrder: index,
            })),
          });
        }
      }

      return transaction.event.update({
        where: { id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.summary !== undefined ? { summary: input.summary } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.location !== undefined ? { location: input.location } : {}),
          ...(input.startDate !== undefined ? { startDate: input.startDate } : {}),
          ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
          ...(input.coverImageId !== undefined ? { coverImageId: input.coverImageId } : {}),
          ...(input.organizerId !== undefined ? { organizerId: input.organizerId } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          updatedById: input.updatedById,
        },
        include: EVENT_DETAIL_INCLUDE,
      });
    });
  }

  async softDelete(id: string, updatedById: string) {
    return this.prisma.event.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedById,
      },
      include: EVENT_LIST_INCLUDE,
    });
  }

  async countActiveMedia(ids: ReadonlyArray<string>): Promise<number> {
    if (ids.length === 0) {
      return 0;
    }

    return this.prisma.media.count({
      where: {
        id: { in: [...ids] },
        deletedAt: null,
      },
    });
  }

  async findActiveMediaRecords(
    ids: ReadonlyArray<string>,
  ): Promise<ReadonlyArray<{ readonly id: string; readonly type: string }>> {
    if (ids.length === 0) {
      return [];
    }

    return this.prisma.media.findMany({
      where: {
        id: { in: [...ids] },
        deletedAt: null,
      },
      select: {
        id: true,
        type: true,
      },
    });
  }

  async countCategories(ids: ReadonlyArray<string>): Promise<number> {
    if (ids.length === 0) {
      return 0;
    }

    return this.prisma.category.count({
      where: {
        id: { in: [...ids] },
      },
    });
  }

  async countTags(ids: ReadonlyArray<string>): Promise<number> {
    if (ids.length === 0) {
      return 0;
    }

    return this.prisma.tag.count({
      where: {
        id: { in: [...ids] },
      },
    });
  }

  async findActiveUserId(id: string): Promise<string | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
        isActive: true,
      },
      select: { id: true },
    });

    return user?.id ?? null;
  }

  private buildWhere(input: IListEventsInput): Prisma.EventWhereInput {
    const filters: Prisma.EventWhereInput[] = [{ deletedAt: null }];

    if (input.publishedOnly) {
      filters.push({ status: 'published' });
    } else if (input.status) {
      filters.push({ status: input.status });
    }

    if (input.search) {
      filters.push({
        OR: [
          { title: { contains: input.search, mode: 'insensitive' } },
          { summary: { contains: input.search, mode: 'insensitive' } },
          { description: { contains: input.search, mode: 'insensitive' } },
          { location: { contains: input.search, mode: 'insensitive' } },
          { slug: { contains: input.search, mode: 'insensitive' } },
        ],
      });
    }

    if (input.from || input.to) {
      filters.push({
        startDate: {
          ...(input.from ? { gte: new Date(input.from) } : {}),
          ...(input.to ? { lte: new Date(input.to) } : {}),
        },
      });
    }

    return { AND: filters };
  }

  private buildOrderBy(
    sortBy: EventSortField | undefined,
    order: SortOrder | undefined,
  ): Prisma.EventOrderByWithRelationInput {
    const direction = order === SORT_ORDERS.ASC ? 'asc' : 'desc';

    switch (sortBy) {
      case EVENT_SORT_FIELDS.TITLE:
        return { title: direction };
      case EVENT_SORT_FIELDS.START_DATE:
        return { startDate: direction };
      case EVENT_SORT_FIELDS.UPDATED_AT:
        return { updatedAt: direction };
      case EVENT_SORT_FIELDS.CREATED_AT:
      default:
        return { createdAt: direction };
    }
  }
}
