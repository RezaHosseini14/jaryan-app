import Link from 'next/link';

import type { IEvent } from '@jaryan/shared';

import { Icon } from '@/components/ui/icon';
import { resolveMediaContentUrl } from '@/lib/media-url';
import { cn } from '@/lib/utils';

interface IPublicEventCardProps {
  readonly event: IEvent;
  readonly href: string;
  readonly dateLabel: string;
  readonly locationLabel: string;
  readonly summaryFallback: string;
  readonly viewDetailsLabel: string;
  readonly className?: string;
}

export function PublicEventCard({
  event,
  href,
  dateLabel,
  locationLabel,
  summaryFallback,
  viewDetailsLabel,
  className,
}: IPublicEventCardProps) {
  const coverUrl = event.coverImage ? resolveMediaContentUrl(event.coverImage.id) : null;

  return (
    <article className={cn('event-card group flex h-full flex-col', className)}>
      <Link href={href} className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background">
        <div className="event-card__media relative overflow-hidden">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={event.coverImage?.originalName ?? event.title}
              className="aspect-[16/10] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary/15 via-muted to-accent/15">
              <Icon name="calendar-bold" className="text-4xl text-primary/50" />
            </div>
          )}

          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

          <div className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
            <Icon name="calendar-bold" className="text-sm" />
            <span className="max-w-[12rem] truncate">{dateLabel}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 p-5">
          <div className="space-y-2">
            <h2 className="text-xl font-bold leading-snug tracking-tight transition-colors group-hover:text-primary">
              {event.title}
            </h2>
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {event.summary ?? summaryFallback}
            </p>
          </div>

          {event.location ? (
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon name="map-point-bold" className="text-sm" />
              </span>
              <span className="line-clamp-1">
                {locationLabel}: {event.location}
              </span>
            </p>
          ) : null}

          <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-primary">
            {viewDetailsLabel}
            <Icon name="alt-arrow-down-bold" className="rotate-90 text-xs transition-transform group-hover:translate-x-0.5 rtl:-rotate-90 rtl:group-hover:-translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
