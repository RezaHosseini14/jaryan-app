import { z } from 'zod';

import {
  CONTENT_STATUS_VALUES,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  EVENT_SORT_FIELD_VALUES,
  MAX_PAGE_LIMIT,
  MIN_PASSWORD_LENGTH,
  SORT_ORDER_VALUES,
  USER_SORT_FIELD_VALUES,
} from '../constants';

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_LIMIT).default(DEFAULT_LIMIT),
  sortBy: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type IPaginationQuery = z.infer<typeof paginationQuerySchema>;

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type ILoginInput = z.infer<typeof loginSchema>;

const optionalNullableString = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    if (value === null || value.length === 0) {
      return null;
    }

    return value;
  });

const optionalUuid = z.string().uuid().optional().nullable();

const optionalUuidArray = z.array(z.string().uuid()).optional();

function validateEventDates(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  context: z.RefinementCtx,
): void {
  if (!startDate || !endDate) {
    return;
  }

  if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'End date must be on or after start date',
      path: ['endDate'],
    });
  }
}

const eventSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(220)
  .regex(/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u, 'Slug must be URL-friendly');

const optionalIsoDate = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine(
    (value) => value === undefined || value === null || value === '' || !Number.isNaN(Date.parse(value)),
    'Invalid date',
  )
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    if (value === null || value.length === 0) {
      return null;
    }

    return new Date(value).toISOString();
  });

export const createEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(200),
    slug: eventSlugSchema.optional(),
    summary: optionalNullableString,
    description: optionalNullableString,
    location: optionalNullableString,
    startDate: optionalIsoDate,
    endDate: optionalIsoDate,
    coverImageId: optionalUuid,
    organizerId: optionalUuid,
    categoryIds: optionalUuidArray,
    tagIds: optionalUuidArray,
    mediaIds: optionalUuidArray,
  })
  .superRefine((data, context) => {
    validateEventDates(data.startDate, data.endDate, context);
  });

export type ICreateEventFormInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(200).optional(),
    slug: eventSlugSchema.optional(),
    summary: optionalNullableString,
    description: optionalNullableString,
    location: optionalNullableString,
    startDate: optionalIsoDate,
    endDate: optionalIsoDate,
    coverImageId: optionalUuid,
    organizerId: optionalUuid,
    categoryIds: optionalUuidArray,
    tagIds: optionalUuidArray,
    mediaIds: optionalUuidArray,
  })
  .superRefine((data, context) => {
    validateEventDates(data.startDate, data.endDate, context);
  });

export type IUpdateEventFormInput = z.infer<typeof updateEventSchema>;

export const eventListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_LIMIT).default(DEFAULT_LIMIT),
  search: z.string().trim().optional(),
  status: z.enum([CONTENT_STATUS_VALUES[0], ...CONTENT_STATUS_VALUES.slice(1)]).optional(),
  from: z
    .string()
    .trim()
    .optional()
    .refine((value) => value === undefined || !Number.isNaN(Date.parse(value)), 'Invalid date'),
  to: z
    .string()
    .trim()
    .optional()
    .refine((value) => value === undefined || !Number.isNaN(Date.parse(value)), 'Invalid date'),
  sortBy: z.enum([EVENT_SORT_FIELD_VALUES[0], ...EVENT_SORT_FIELD_VALUES.slice(1)]).optional(),
  order: z.enum([SORT_ORDER_VALUES[0], ...SORT_ORDER_VALUES.slice(1)]).optional(),
});

export type IEventListQueryInput = z.infer<typeof eventListQuerySchema>;

const passwordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);

export const createUserSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(255),
  password: passwordSchema,
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  roleId: z.string().uuid('Invalid role'),
  isActive: z.boolean().optional(),
});

export type ICreateUserFormInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(255).optional(),
  password: z
    .string()
    .optional()
    .transform((value) => {
      if (value === undefined || value.length === 0) {
        return undefined;
      }

      return value;
    })
    .pipe(passwordSchema.optional()),
  currentPassword: z
    .string()
    .optional()
    .transform((value) => {
      if (value === undefined || value.length === 0) {
        return undefined;
      }

      return value;
    }),
  firstName: z.string().trim().min(1, 'First name is required').max(100).optional(),
  lastName: z.string().trim().min(1, 'Last name is required').max(100).optional(),
  roleId: z.string().uuid('Invalid role').optional(),
  isActive: z.boolean().optional(),
});

export type IUpdateUserFormInput = z.infer<typeof updateUserSchema>;

export const userListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_LIMIT).default(DEFAULT_LIMIT),
  search: z.string().trim().optional(),
  roleId: z.string().uuid().optional(),
  isActive: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((value) => {
      if (value === undefined) {
        return undefined;
      }

      if (typeof value === 'boolean') {
        return value;
      }

      return value === 'true';
    }),
  sortBy: z.enum([USER_SORT_FIELD_VALUES[0], ...USER_SORT_FIELD_VALUES.slice(1)]).optional(),
  order: z.enum([SORT_ORDER_VALUES[0], ...SORT_ORDER_VALUES.slice(1)]).optional(),
});

export type IUserListQueryInput = z.infer<typeof userListQuerySchema>;

const roleNameSchema = z
  .string()
  .trim()
  .min(2, 'Role name is required')
  .max(64)
  .regex(/^[A-Z][A-Z0-9_]*$/, 'Role name must be UPPER_SNAKE_CASE')
  .transform((value) => value.toUpperCase());

export const createRoleSchema = z.object({
  name: roleNameSchema,
  description: z.string().trim().min(1, 'Description is required').max(255),
  permissionIds: z.array(z.string().uuid()).min(1, 'Select at least one permission'),
});

export type ICreateRoleFormInput = z.infer<typeof createRoleSchema>;

export const updateRoleSchema = z
  .object({
    description: z.string().trim().min(1).max(255).optional(),
    permissionIds: z.array(z.string().uuid()).min(1).optional(),
  })
  .refine(
    (value) => value.description !== undefined || value.permissionIds !== undefined,
    { message: 'At least one field is required' },
  );

export type IUpdateRoleFormInput = z.infer<typeof updateRoleSchema>;
