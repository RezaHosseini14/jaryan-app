import type { ReactNode } from 'react';

import type { IEvent, IEventMediaSummary } from '@jaryan/shared';

import { AudioWavePlayer } from '@/components/ui/audio-wave-player';
import { Icon, type IconName } from '@/components/ui/icon';
import { ImageLightboxGallery } from '@/components/ui/image-lightbox-gallery';
import { VideoPlayer } from '@/components/ui/video-player';
import { groupEventMedia } from '@/features/events/utils/event-media';
import { toGallerySlidesFromMedia } from '@/lib/gallery';
import { formatMediaDisplayName } from '@/lib/media-display';
import { resolveMediaContentUrl } from '@/lib/media-url';
import { cn } from '@/lib/utils';

interface IEventMediaSectionProps {
  readonly event: IEvent;
  readonly t: (key: string) => string;
  readonly className?: string;
  readonly excludeCover?: boolean;
  readonly galleryLayout?: 'grid' | 'row';
  readonly onGalleryImageClick?: (index: number) => void;
  readonly renderGalleryLightbox?: boolean;
}

function MediaSectionHeading({
  icon,
  children,
}: {
  readonly icon: IconName;
  readonly children: ReactNode;
}) {
  return (
    <h2 className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wide text-foreground">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon name={icon} className="text-lg" />
      </span>
      <span>{children}</span>
      <span className="ms-auto hidden h-px flex-1 bg-gradient-to-r from-border to-transparent sm:block" />
    </h2>
  );
}

function MediaFileList({
  items,
  renderItem,
}: {
  readonly items: ReadonlyArray<IEventMediaSummary>;
  readonly renderItem: (item: IEventMediaSummary) => ReactNode;
}) {
  if (items.length === 0) {
    return null;
  }

  return <div className="space-y-4">{items.map((item) => renderItem(item))}</div>;
}

export function EventMediaSection({
  event,
  t,
  className,
  excludeCover = false,
  galleryLayout = 'grid',
  onGalleryImageClick,
  renderGalleryLightbox = true,
}: IEventMediaSectionProps) {
  const groupedMedia = groupEventMedia(event);
  const galleryImages = excludeCover
    ? groupedMedia.images
    : [...(groupedMedia.coverImage ? [groupedMedia.coverImage] : []), ...groupedMedia.images];
  const gallerySlides = toGallerySlidesFromMedia(galleryImages);

  const hasGallery = gallerySlides.length > 0;
  const hasVideos = groupedMedia.videos.length > 0;
  const hasAudio = groupedMedia.audio.length > 0;

  if (!hasGallery && !hasVideos && !hasAudio) {
    return null;
  }

  return (
    <section className={cn('space-y-6', className)}>
      {hasGallery ? (
        <div className="event-section-panel space-y-5 p-5 sm:p-6">
          <MediaSectionHeading icon="gallery-bold-duotone">{t('events.galleryImages')}</MediaSectionHeading>
          <ImageLightboxGallery
            images={gallerySlides}
            layout={galleryLayout}
            showCaptions={galleryLayout !== 'row'}
            onImageClick={onGalleryImageClick}
            renderLightbox={renderGalleryLightbox && !onGalleryImageClick}
          />
        </div>
      ) : null}

      {hasVideos ? (
        <div className="event-section-panel space-y-5 p-5 sm:p-6">
          <MediaSectionHeading icon="video-library-bold-duotone">{t('events.mediaVideos')}</MediaSectionHeading>
          <MediaFileList
            items={groupedMedia.videos}
            renderItem={(mediaItem) => {
              const displayName = formatMediaDisplayName(mediaItem.originalName);

              return (
                <div
                  key={mediaItem.id}
                  className="overflow-hidden rounded-2xl border border-border/60 bg-background/50 shadow-sm"
                >
                  <VideoPlayer
                    src={resolveMediaContentUrl(mediaItem.id)}
                    mimeType={mediaItem.mimeType}
                    title={displayName}
                    variant="plain"
                  />
                </div>
              );
            }}
          />
        </div>
      ) : null}

      {hasAudio ? (
        <div className="event-section-panel space-y-5 p-5 sm:p-6">
          <MediaSectionHeading icon="music-library-2-bold-duotone">{t('events.mediaAudio')}</MediaSectionHeading>
          <div className="divide-y divide-border/70 rounded-2xl border border-border/60 bg-background/40">
            {groupedMedia.audio.map((mediaItem) => (
              <div key={mediaItem.id} className="px-4 py-5 first:pt-4 last:pb-4">
                <AudioWavePlayer
                  src={resolveMediaContentUrl(mediaItem.id)}
                  title={formatMediaDisplayName(mediaItem.originalName)}
                  variant="plain"
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
