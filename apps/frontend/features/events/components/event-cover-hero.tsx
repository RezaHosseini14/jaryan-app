import type { IGallerySlide } from '@/lib/gallery';
import { cn } from '@/lib/utils';

interface IEventCoverHeroProps {
  readonly image: IGallerySlide;
  readonly className?: string;
}

export function EventCoverHero({ image, className }: IEventCoverHeroProps) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-3xl border border-border/50 bg-muted/20 shadow-[0_24px_60px_color-mix(in_srgb,var(--color-primary)_18%,transparent)] ring-1 ring-white/10',
        className,
      )}
    >
      <img
        src={image.src}
        alt={image.alt}
        className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02] sm:aspect-[21/9]"
        draggable={false}
      />

      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 opacity-70" />
    </div>
  );
}
