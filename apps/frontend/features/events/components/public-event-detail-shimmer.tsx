import type { ReactNode } from 'react';

import { Shimmer } from '@/components/ui/shimmer';
import { cn } from '@/lib/utils';

function ShimmerMetaItem() {
  return (
    <Shimmer className="h-[5.5rem] rounded-2xl" />
  );
}

function ShimmerSectionHeading() {
  return <Shimmer className="h-9 w-48 rounded-xl" />;
}

function ShimmerGalleryRow() {
  return (
    <div className="flex gap-3 overflow-hidden pb-2">
      {Array.from({ length: 4 }, (_, index) => (
        <Shimmer
          key={`gallery-thumb-${index}`}
          stagger={((index % 5) + 1) as 1 | 2 | 3 | 4 | 5}
          className="aspect-[4/3] w-44 shrink-0 rounded-xl sm:w-52 md:w-56"
        />
      ))}
    </div>
  );
}

function ShimmerVideoBlock() {
  return <Shimmer className="aspect-video w-full rounded-2xl" />;
}

function ShimmerAudioBlock() {
  return (
    <div className="flex items-center gap-3 px-4 py-5">
      <Shimmer className="h-10 w-10 shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Shimmer className="h-3.5 w-32 rounded-full" />
        <Shimmer className="h-10 w-full rounded-lg" />
      </div>
      <Shimmer className="h-3.5 w-10 shrink-0 rounded-full" />
    </div>
  );
}

function ShimmerMediaSection({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={cn('event-section-panel space-y-5 p-5 sm:p-6', className)}>
      <ShimmerSectionHeading />
      {children}
    </div>
  );
}

export function PublicEventDetailShimmer() {
  return (
    <div className="event-detail-shell">
      <article
        className="relative mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        aria-busy="true"
        aria-live="polite"
      >
        <Shimmer className="h-10 w-40 rounded-full" stagger={1} />

        <Shimmer
          className="aspect-[16/9] w-full rounded-3xl sm:aspect-[21/9]"
          stagger={2}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <ShimmerMetaItem />
          <ShimmerMetaItem />
          <ShimmerMetaItem />
          <ShimmerMetaItem />
        </div>

        <div className="event-section-panel space-y-5 p-6 sm:p-8">
          <div className="space-y-3 border-b border-border/60 pb-5">
            <Shimmer className="h-9 w-3/4 max-w-lg rounded-lg" stagger={3} />
            <Shimmer className="h-5 w-full max-w-2xl rounded-full" stagger={4} />
            <Shimmer className="h-5 w-2/3 max-w-xl rounded-full" stagger={5} />
          </div>
          <div className="space-y-2.5">
            <Shimmer className="h-4 w-full rounded-full" />
            <Shimmer className="h-4 w-full rounded-full" />
            <Shimmer className="h-4 w-5/6 rounded-full" />
          </div>
        </div>

        <section className="space-y-6">
          <ShimmerMediaSection>
            <ShimmerGalleryRow />
          </ShimmerMediaSection>

          <ShimmerMediaSection>
            <ShimmerVideoBlock />
          </ShimmerMediaSection>

          <ShimmerMediaSection>
            <div className="divide-y divide-border/70 rounded-2xl border border-border/60">
              <ShimmerAudioBlock />
              <ShimmerAudioBlock />
            </div>
          </ShimmerMediaSection>
        </section>
      </article>
    </div>
  );
}
