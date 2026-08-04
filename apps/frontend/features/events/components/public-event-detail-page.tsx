'use client';

import { useState } from 'react';
import Link from 'next/link';

import { ImageLightbox } from '@/components/ui/image-lightbox';
import { Icon } from '@/components/ui/icon';
import { RichTextContent } from '@/components/ui/rich-text-content';
import { EventCoverHero } from '@/features/events/components/event-cover-hero';
import { EventDetailMeta } from '@/features/events/components/event-detail-meta';
import { EventMediaSection } from '@/features/events/components/event-media-section';
import { usePublicEvent } from '@/features/events/hooks/use-public-events';
import { groupEventMedia } from '@/features/events/utils/event-media';
import { useImageLightbox } from '@/hooks/use-image-lightbox';
import { toGallerySlidesFromMedia } from '@/lib/gallery';
import { PublicEventDetailShimmer } from '@/features/events/components/public-event-detail-shimmer';
import { ErrorState } from '@/components/ui/error-state';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { shareContent } from '@/lib/share';
import { Button } from '@/components/ui/button';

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
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const groupedMedia = data ? groupEventMedia(data) : null;
  const coverSlide = groupedMedia?.coverImage
    ? toGallerySlidesFromMedia([groupedMedia.coverImage])[0]
    : undefined;
  const gallerySlides = groupedMedia ? toGallerySlidesFromMedia(groupedMedia.images) : [];
  const lightbox = useImageLightbox({ totalSlides: gallerySlides.length, loop: true });

  if (isPending) {
    return <PublicEventDetailShimmer />;
  }

  if (isError || !data) {
    return (
      <div className="event-detail-shell px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title={t('common.errorTitle')}
          message={getApiErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const organizerName = data.organizer
    ? `${data.organizer.firstName} ${data.organizer.lastName}`
    : null;

  const handleShare = (): void => {
    void (async () => {
      const result = await shareContent({
        title: data.title,
        text: data.summary ?? undefined,
        url: window.location.href,
      });

      if (result === 'copied') {
        setShareFeedback(t('events.shareLinkCopied'));
      } else if (result === 'failed') {
        setShareFeedback(t('events.shareFailed'));
      } else {
        return;
      }

      window.setTimeout(() => {
        setShareFeedback(null);
      }, 2500);
    })();
  };

  return (
    <div className="event-detail-shell">
      <article className="relative mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t('events.share')}
              onClick={handleShare}
            >
              <Icon name="share-bold-duotone" className="text-xl" />
            </Button>
            {shareFeedback ? (
              <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
                {shareFeedback}
              </p>
            ) : null}
          </div>
          <Link
            href={withLocale(locale, '/events')}
            className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-4 py-2 text-sm font-medium text-muted-foreground backdrop-blur-sm transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
          >
            {t('events.backToList')}
            <Icon name="alt-arrow-down-bold" className="-rotate-90 text-xs rtl:rotate-90" />
          </Link>
        </div>
        {coverSlide ? <EventCoverHero image={coverSlide} /> : null}

        <div className="space-y-8">
          <EventDetailMeta
            startDateLabel={t('events.startDate')}
            endDateLabel={t('events.endDate')}
            locationLabel={t('events.location')}
            organizerLabel={t('events.organizer')}
            startDate={formatDateTime(data.startDate, locale)}
            endDate={formatDateTime(data.endDate, locale)}
            location={data.location}
            organizerName={organizerName}
          />

          <section className="event-section-panel space-y-5 p-6 sm:p-8">
            <header className="space-y-3 border-b border-border/60 pb-5">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {data.title}
              </h1>
              {data.summary ? (
                <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">
                  {data.summary}
                </p>
              ) : null}
            </header>

            {data.description ? (
              <RichTextContent value={data.description} />
            ) : (
              <p className="text-muted-foreground">{t('events.noDescription')}</p>
            )}
          </section>
        </div>

        <EventMediaSection
          event={data}
          t={t}
          excludeCover
          galleryLayout="row"
          onGalleryImageClick={(index) => lightbox.open(index)}
          renderGalleryLightbox={false}
          className="pt-2"
        />

        {gallerySlides.length > 0 ? (
          <ImageLightbox
            images={gallerySlides}
            isOpen={lightbox.isOpen}
            activeIndex={lightbox.activeIndex}
            canGoPrevious={lightbox.canGoPrevious}
            canGoNext={lightbox.canGoNext}
            onClose={lightbox.close}
            onPrevious={lightbox.goPrevious}
            onNext={lightbox.goNext}
            onGoTo={lightbox.goTo}
          />
        ) : null}
      </article>
    </div>
  );
}
