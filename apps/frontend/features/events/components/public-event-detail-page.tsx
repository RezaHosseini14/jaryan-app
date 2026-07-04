'use client';

import Link from 'next/link';

import { usePublicEvent } from '@/features/events/hooks/use-public-events';
import { EventMediaSection } from '@/features/events/components/event-media-section';
import { ErrorState } from '@/components/ui/error-state';
import { Shimmer } from '@/components/ui/shimmer';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

interface IPublicEventDetailPageProps {
  readonly slug: string;
}

function formatDateTime(value: string | null, locale: string): string {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function PublicEventDetailPage({ slug }: IPublicEventDetailPageProps) {
  const { t, locale } = useTranslations();
  const { data, isPending, isError, error, refetch } = usePublicEvent(slug);

  if (isPending) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-10 w-2/3 rounded-lg" />
        <Shimmer className="h-6 w-1/3 rounded-lg" />
        <Shimmer className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={getApiErrorMessage(error)}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link
        href={withLocale(locale, '/events')}
        className="inline-flex text-sm font-medium text-primary hover:underline"
      >
        {t('events.backToList')}
      </Link>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold">{data.title}</h1>
        {data.summary ? <p className="text-lg text-muted-foreground">{data.summary}</p> : null}
      </header>

      <EventMediaSection event={data} t={t} />

      <dl className="grid gap-3 rounded-2xl border border-border/60 bg-background/40 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">{t('events.startDate')}</dt>
          <dd className="font-medium">{formatDateTime(data.startDate, locale)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('events.endDate')}</dt>
          <dd className="font-medium">{formatDateTime(data.endDate, locale)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('events.location')}</dt>
          <dd className="font-medium">{data.location ?? '—'}</dd>
        </div>
        {data.organizer ? (
          <div>
            <dt className="text-muted-foreground">{t('events.organizer')}</dt>
            <dd className="font-medium">
              {data.organizer.firstName} {data.organizer.lastName}
            </dd>
          </div>
        ) : null}
      </dl>

      {data.description ? (
        <div className="prose prose-neutral max-w-none dark:prose-invert">
          <p className="whitespace-pre-wrap leading-7">{data.description}</p>
        </div>
      ) : (
        <p className="text-muted-foreground">{t('events.noDescription')}</p>
      )}
    </article>
  );
}
