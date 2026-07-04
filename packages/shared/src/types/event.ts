import type {
  CONTENT_STATUSES,
  EVENT_SORT_FIELDS,
  MEDIA_TYPES,
  SORT_ORDERS,
} from '../constants';

export type ContentStatus = (typeof CONTENT_STATUSES)[keyof typeof CONTENT_STATUSES];
export type EventSortField = (typeof EVENT_SORT_FIELDS)[keyof typeof EVENT_SORT_FIELDS];
export type SortOrder = (typeof SORT_ORDERS)[keyof typeof SORT_ORDERS];
export type MediaType = (typeof MEDIA_TYPES)[keyof typeof MEDIA_TYPES];

export interface IEventUserSummary {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
}

export interface IEventMediaSummary {
  readonly id: string;
  readonly filename: string;
  readonly originalName: string;
  readonly mimeType: string;
  readonly type: MediaType;
  readonly path: string;
  readonly sortOrder?: number;
}

export interface IEventCategorySummary {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

export interface IEventTagSummary {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

export interface IEvent {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly summary: string | null;
  readonly description: string | null;
  readonly location: string | null;
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly status: ContentStatus;
  readonly coverImageId: string | null;
  readonly coverImage: IEventMediaSummary | null;
  readonly organizerId: string | null;
  readonly organizer: IEventUserSummary | null;
  readonly createdById: string;
  readonly createdBy: IEventUserSummary;
  readonly updatedById: string | null;
  readonly updatedBy: IEventUserSummary | null;
  readonly categories: ReadonlyArray<IEventCategorySummary>;
  readonly tags: ReadonlyArray<IEventTagSummary>;
  readonly media?: ReadonlyArray<IEventMediaSummary>;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IEventListQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly status?: ContentStatus;
  readonly from?: string;
  readonly to?: string;
  readonly sortBy?: EventSortField;
  readonly order?: SortOrder;
}

export interface ICreateEventInput {
  readonly title: string;
  readonly slug?: string;
  readonly summary?: string | null;
  readonly description?: string | null;
  readonly location?: string | null;
  readonly startDate?: string | null;
  readonly endDate?: string | null;
  readonly coverImageId?: string | null;
  readonly organizerId?: string | null;
  readonly categoryIds?: ReadonlyArray<string>;
  readonly tagIds?: ReadonlyArray<string>;
  readonly mediaIds?: ReadonlyArray<string>;
}

export interface IUpdateEventInput {
  readonly title?: string;
  readonly slug?: string;
  readonly summary?: string | null;
  readonly description?: string | null;
  readonly location?: string | null;
  readonly startDate?: string | null;
  readonly endDate?: string | null;
  readonly coverImageId?: string | null;
  readonly organizerId?: string | null;
  readonly categoryIds?: ReadonlyArray<string>;
  readonly tagIds?: ReadonlyArray<string>;
  readonly mediaIds?: ReadonlyArray<string>;
}
