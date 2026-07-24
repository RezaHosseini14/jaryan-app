'use client';

import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import type { ICreateEventInput, IEvent, IUpdateEventInput } from '@jaryan/shared';

import {
  EventMediaFields,
  type IMediaPreviewItem,
} from '@/features/events/components/event-media-fields';
import { groupEventMedia } from '@/features/events/utils/event-media';

import { Button } from '@/components/ui/button';
import { DateTimePicker } from '@/components/ui/date-time-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { normalizeRichText } from '@/lib/rich-text';

const eventFormSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    slug: z.string().trim(),
    summary: z.string(),
    description: z.string(),
    location: z.string(),
    startDate: z.string(),
    endDate: z.string(),
  })
  .superRefine((data, context) => {
    if (!data.startDate || !data.endDate) {
      return;
    }

    if (new Date(data.endDate).getTime() < new Date(data.startDate).getTime()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date must be on or after start date',
        path: ['endDate'],
      });
    }

    if (data.slug.length > 0) {
      const isValidSlug = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(data.slug);

      if (!isValidSlug) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Slug must be URL-friendly',
          path: ['slug'],
        });
      }
    }
  });

type EventFormValues = z.infer<typeof eventFormSchema>;

interface IEventFormProps {
  readonly mode: 'create' | 'edit';
  readonly initialEvent?: IEvent;
  readonly isSubmitting: boolean;
  readonly error: unknown;
  readonly onSubmit: (input: ICreateEventInput | IUpdateEventInput) => void;
  readonly onCancel: () => void;
}

function toDateTimeLocalValue(value: string | null | undefined): string {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (part: number): string => String(part).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toIsoOrNull(value: string): string | null {
  if (!value) {
    return null;
  }

  return new Date(value).toISOString();
}

function toMediaPreviewItem(
  mediaItem: {
    readonly id: string;
    readonly originalName: string;
    readonly type: IMediaPreviewItem['type'];
    readonly mimeType?: string;
  },
): IMediaPreviewItem {
  return {
    id: mediaItem.id,
    originalName: mediaItem.originalName,
    type: mediaItem.type,
    ...(mediaItem.mimeType ? { mimeType: mediaItem.mimeType } : {}),
  };
}

function toPayload(
  values: EventFormValues,
  coverImageId: string | null,
  imageItems: ReadonlyArray<IMediaPreviewItem>,
  videoItems: ReadonlyArray<IMediaPreviewItem>,
  audioItems: ReadonlyArray<IMediaPreviewItem>,
): ICreateEventInput {
  return {
    title: values.title.trim(),
    ...(values.slug.trim().length > 0 ? { slug: values.slug.trim() } : {}),
    summary: values.summary.trim() || null,
    description: normalizeRichText(values.description),
    location: values.location.trim() || null,
    startDate: toIsoOrNull(values.startDate),
    endDate: toIsoOrNull(values.endDate),
    coverImageId,
    mediaIds: [...imageItems, ...videoItems, ...audioItems].map((item) => item.id),
  };
}

function getDefaultFormValues(initialEvent?: IEvent): EventFormValues {
  return {
    title: initialEvent?.title ?? '',
    slug: initialEvent?.slug ?? '',
    summary: initialEvent?.summary ?? '',
    description: initialEvent?.description ?? '',
    location: initialEvent?.location ?? '',
    startDate: toDateTimeLocalValue(initialEvent?.startDate),
    endDate: toDateTimeLocalValue(initialEvent?.endDate),
  };
}

export function EventForm({
  mode,
  initialEvent,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: IEventFormProps) {
  const { t } = useTranslations();
  const [coverImageId, setCoverImageId] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<IMediaPreviewItem | null>(null);
  const [imageItems, setImageItems] = useState<IMediaPreviewItem[]>([]);
  const [videoItems, setVideoItems] = useState<IMediaPreviewItem[]>([]);
  const [audioItems, setAudioItems] = useState<IMediaPreviewItem[]>([]);
  const hydratedEventIdRef = useRef<string | null>(null);
  const [descriptionEditorKey, setDescriptionEditorKey] = useState(
    () => initialEvent?.id ?? 'create',
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: getDefaultFormValues(initialEvent),
  });

  useEffect(() => {
    if (!initialEvent) {
      return;
    }

    if (hydratedEventIdRef.current === initialEvent.id) {
      return;
    }

    hydratedEventIdRef.current = initialEvent.id;

    const groupedMedia = groupEventMedia(initialEvent);

    reset(getDefaultFormValues(initialEvent));
    setDescriptionEditorKey(initialEvent.id);

    setCoverImageId(initialEvent.coverImageId);
    setCoverImage(
      groupedMedia.coverImage
        ? toMediaPreviewItem({ ...groupedMedia.coverImage, type: 'image' })
        : null,
    );
    setImageItems(groupedMedia.images.map((item) => toMediaPreviewItem({ ...item, type: 'image' })));
    setVideoItems(groupedMedia.videos.map((item) => toMediaPreviewItem({ ...item, type: 'video' })));
    setAudioItems(groupedMedia.audio.map((item) => toMediaPreviewItem({ ...item, type: 'audio' })));
  }, [initialEvent, reset]);

  const errorMessage = error ? getApiErrorMessage(error) : null;

  return (
    <form
      className="space-y-5 rounded-2xl border border-border/60 bg-background/40 p-5"
      onSubmit={handleSubmit((values) =>
        onSubmit(toPayload(values, coverImageId, imageItems, videoItems, audioItems)),
      )}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="event-title">{t('dashboardEvents.title')}</Label>
          <Input id="event-title" {...register('title')} aria-invalid={Boolean(errors.title)} />
          {errors.title ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardEvents.titleRequired')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-slug">{t('dashboardEvents.slug')}</Label>
          <Input
            id="event-slug"
            {...register('slug')}
            placeholder={t('dashboardEvents.slugPlaceholder')}
            aria-invalid={Boolean(errors.slug)}
          />
          {errors.slug ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardEvents.slugInvalid')}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">{t('dashboardEvents.slugHint')}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-location">{t('dashboardEvents.location')}</Label>
          <Input id="event-location" {...register('location')} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-start-date">{t('dashboardEvents.startDate')}</Label>
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <DateTimePicker
                id="event-start-date"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-end-date">{t('dashboardEvents.endDate')}</Label>
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <DateTimePicker
                id="event-end-date"
                value={field.value}
                onChange={field.onChange}
                aria-invalid={Boolean(errors.endDate)}
              />
            )}
          />
          {errors.endDate ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardEvents.dateRangeInvalid')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-summary">{t('dashboardEvents.summary')}</Label>
          <Input id="event-summary" {...register('summary')} />
        </div>

        <div className="col-span-full space-y-1.5 border-t border-border/40 pt-5">
          <Label htmlFor="event-description">{t('dashboardEvents.description')}</Label>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                key={descriptionEditorKey}
                id="event-description"
                value={field.value}
                onChange={field.onChange}
                placeholder={t('dashboardEvents.descriptionPlaceholder')}
                disabled={isSubmitting}
              />
            )}
          />
        </div>
      </div>

      <EventMediaFields
        coverImageId={coverImageId}
        coverImage={coverImage}
        imageItems={imageItems}
        videoItems={videoItems}
        audioItems={audioItems}
        onCoverChange={(nextCoverImageId, nextCoverImage) => {
          setCoverImageId(nextCoverImageId);
          setCoverImage(nextCoverImage);
        }}
        onImageItemsChange={(items) => setImageItems([...items])}
        onVideoItemsChange={(items) => setVideoItems([...items])}
        onAudioItemsChange={(items) => setAudioItems([...items])}
      />

      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t('dashboardEvents.cancel')}
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {mode === 'create' ? t('dashboardEvents.createSubmit') : t('dashboardEvents.updateSubmit')}
        </Button>
      </div>
    </form>
  );
}
