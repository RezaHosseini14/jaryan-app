'use client';



import { useEffect, useState } from 'react';



import { zodResolver } from '@hookform/resolvers/zod';

import { useForm } from 'react-hook-form';

import { z } from 'zod';



import type { ICreateEventInput, IEvent, IUpdateEventInput } from '@jaryan/shared';



import { EventMediaFields } from '@/features/events/components/event-media-fields';

import { groupEventMedia } from '@/features/events/utils/event-media';



import { Button } from '@/components/ui/button';

import { Input } from '@/components/ui/input';

import { Label } from '@/components/ui/label';

import { getApiErrorMessage } from '@/services/api-client';

import { useTranslations } from '@/lib/i18n/dictionary-provider';

import { cn } from '@/lib/utils';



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



interface IMediaPreviewItem {

  readonly id: string;

  readonly originalName: string;

}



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



function toPayload(

  values: EventFormValues,

  coverImageId: string | null,

  galleryMediaIds: ReadonlyArray<string>,

): ICreateEventInput {

  return {

    title: values.title.trim(),

    ...(values.slug.trim().length > 0 ? { slug: values.slug.trim() } : {}),

    summary: values.summary.trim() || null,

    description: values.description.trim() || null,

    location: values.location.trim() || null,

    startDate: toIsoOrNull(values.startDate),

    endDate: toIsoOrNull(values.endDate),

    coverImageId,

    mediaIds: [...galleryMediaIds],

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

  const [galleryMediaIds, setGalleryMediaIds] = useState<string[]>([]);

  const [galleryItems, setGalleryItems] = useState<IMediaPreviewItem[]>([]);



  const {

    register,

    handleSubmit,

    reset,

    formState: { errors },

  } = useForm<EventFormValues>({

    resolver: zodResolver(eventFormSchema),

    defaultValues: {

      title: '',

      slug: '',

      summary: '',

      description: '',

      location: '',

      startDate: '',

      endDate: '',

    },

  });



  useEffect(() => {

    if (!initialEvent) {

      setCoverImageId(null);

      setCoverImage(null);

      setGalleryMediaIds([]);

      setGalleryItems([]);

      return;

    }



    const groupedMedia = groupEventMedia(initialEvent);



    reset({

      title: initialEvent.title,

      slug: initialEvent.slug,

      summary: initialEvent.summary ?? '',

      description: initialEvent.description ?? '',

      location: initialEvent.location ?? '',

      startDate: toDateTimeLocalValue(initialEvent.startDate),

      endDate: toDateTimeLocalValue(initialEvent.endDate),

    });



    setCoverImageId(initialEvent.coverImageId);

    setCoverImage(

      groupedMedia.coverImage

        ? {

            id: groupedMedia.coverImage.id,

            originalName: groupedMedia.coverImage.originalName,

          }

        : null,

    );

    setGalleryMediaIds(groupedMedia.images.map((item) => item.id));

    setGalleryItems(

      groupedMedia.images.map((item) => ({

        id: item.id,

        originalName: item.originalName,

      })),

    );

  }, [initialEvent, reset]);



  const errorMessage = error ? getApiErrorMessage(error) : null;



  return (

    <form

      className="space-y-5 rounded-2xl border border-border/60 bg-background/40 p-5"

      onSubmit={handleSubmit((values) =>

        onSubmit(toPayload(values, coverImageId, galleryMediaIds)),

      )}

      noValidate

    >

      <div className="grid gap-4 md:grid-cols-2">

        <div className="space-y-1.5 md:col-span-2">

          <Label htmlFor="event-title">{t('dashboardEvents.title')}</Label>

          <Input

            id="event-title"

            {...register('title')}

            aria-invalid={Boolean(errors.title)}

          />

          {errors.title ? (

            <p className="text-sm text-destructive" role="alert">

              {t('dashboardEvents.titleRequired')}

            </p>

          ) : null}

        </div>



        <div className="space-y-1.5 md:col-span-2">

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



        <div className="space-y-1.5 md:col-span-2">

          <Label htmlFor="event-summary">{t('dashboardEvents.summary')}</Label>

          <Input id="event-summary" {...register('summary')} />

        </div>



        <div className="space-y-1.5 md:col-span-2">

          <Label htmlFor="event-description">{t('dashboardEvents.description')}</Label>

          <textarea

            id="event-description"

            rows={6}

            className={cn(

              'flex w-full rounded-md border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50',

            )}

            {...register('description')}

          />

        </div>



        <div className="space-y-1.5">

          <Label htmlFor="event-location">{t('dashboardEvents.location')}</Label>

          <Input id="event-location" {...register('location')} />

        </div>



        <div className="space-y-1.5">

          <Label htmlFor="event-start-date">{t('dashboardEvents.startDate')}</Label>

          <Input id="event-start-date" type="datetime-local" {...register('startDate')} />

        </div>



        <div className="space-y-1.5">

          <Label htmlFor="event-end-date">{t('dashboardEvents.endDate')}</Label>

          <Input

            id="event-end-date"

            type="datetime-local"

            {...register('endDate')}

            aria-invalid={Boolean(errors.endDate)}

          />

          {errors.endDate ? (

            <p className="text-sm text-destructive" role="alert">

              {t('dashboardEvents.dateRangeInvalid')}

            </p>

          ) : null}

        </div>

      </div>



      <EventMediaFields

        coverImageId={coverImageId}

        coverImage={coverImage}

        galleryMediaIds={galleryMediaIds}

        galleryItems={galleryItems}

        onCoverChange={(nextCoverImageId, nextCoverImage) => {

          setCoverImageId(nextCoverImageId);

          setCoverImage(nextCoverImage);

        }}

        onGalleryChange={(nextGalleryMediaIds, nextGalleryItems) => {

          setGalleryMediaIds([...nextGalleryMediaIds]);

          setGalleryItems([...nextGalleryItems]);

        }}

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

          {mode === 'create'

            ? t('dashboardEvents.createSubmit')

            : t('dashboardEvents.updateSubmit')}

        </Button>

      </div>

    </form>

  );

}

