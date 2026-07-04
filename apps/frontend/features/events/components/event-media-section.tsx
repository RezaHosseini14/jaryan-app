import type { ReactNode } from 'react';

import type { IEvent, IEventMediaSummary } from '@jaryan/shared';

import { groupEventMedia } from '@/features/events/utils/event-media';
import { resolveMediaContentUrl } from '@/lib/media-url';
import { cn } from '@/lib/utils';

interface IEventMediaSectionProps {
  readonly event: IEvent;
  readonly t: (key: string) => string;
  readonly className?: string;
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

  return <div className="space-y-3">{items.map((item) => renderItem(item))}</div>;
}

export function EventMediaSection({ event, t, className }: IEventMediaSectionProps) {
  const groupedMedia = groupEventMedia(event);

  if (!groupedMedia.hasMedia) {
    return null;
  }

  return (
    <section className={cn('space-y-6', className)}>
      {groupedMedia.coverImage ? (
        <figure className="overflow-hidden rounded-2xl border border-border/60 bg-background/40">
          <img
            src={resolveMediaContentUrl(groupedMedia.coverImage.id)}
            alt={groupedMedia.coverImage.originalName}
            className="aspect-[16/9] w-full object-cover"
          />
          <figcaption className="px-4 py-2 text-xs text-muted-foreground">
            {t('events.coverImage')}
          </figcaption>
        </figure>
      ) : null}

      {groupedMedia.images.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {t('events.mediaImages')}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {groupedMedia.images.map((mediaItem) => (
              <figure
                key={mediaItem.id}
                className="overflow-hidden rounded-xl border border-border/60 bg-background/40"
              >
                <img
                  src={resolveMediaContentUrl(mediaItem.id)}
                  alt={mediaItem.originalName}
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="truncate px-3 py-2 text-xs text-muted-foreground">
                  {mediaItem.originalName}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}

      {groupedMedia.videos.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {t('events.mediaVideos')}
          </h2>
          <MediaFileList
            items={groupedMedia.videos}
            renderItem={(mediaItem) => (
              <video
                key={mediaItem.id}
                controls
                preload="metadata"
                className="w-full rounded-xl border border-border/60 bg-black"
                src={resolveMediaContentUrl(mediaItem.id)}
              >
                {mediaItem.originalName}
              </video>
            )}
          />
        </div>
      ) : null}

      {groupedMedia.audio.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {t('events.mediaAudio')}
          </h2>
          <MediaFileList
            items={groupedMedia.audio}
            renderItem={(mediaItem) => (
              <div
                key={mediaItem.id}
                className="rounded-xl border border-border/60 bg-background/40 p-3"
              >
                <p className="mb-2 truncate text-sm font-medium">{mediaItem.originalName}</p>
                <audio controls preload="metadata" className="w-full" src={resolveMediaContentUrl(mediaItem.id)}>
                  {mediaItem.originalName}
                </audio>
              </div>
            )}
          />
        </div>
      ) : null}
    </section>
  );
}
