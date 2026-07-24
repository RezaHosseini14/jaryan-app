import { Shimmer } from '@/components/ui/shimmer';
import { cn } from '@/lib/utils';

function ShimmerField({
  className,
  isTall = false,
}: {
  readonly className?: string;
  readonly isTall?: boolean;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Shimmer className="h-4 w-24 rounded-full" />
      <Shimmer className={cn('w-full rounded-md', isTall ? 'h-32' : 'h-10')} />
    </div>
  );
}

function ShimmerMediaSection() {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Shimmer className="h-4 w-28 rounded-full" />
        <Shimmer className="h-8 w-28 rounded-md" />
      </div>
      <Shimmer className="h-3 w-full max-w-sm rounded-full" />
    </div>
  );
}

export function EventFormShimmer() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <Shimmer className="h-8 w-56 rounded-lg" stagger={1} />
        <Shimmer className="h-4 w-80 max-w-full rounded-full" stagger={2} />
      </div>

      <div className="space-y-5 rounded-2xl border border-border/60 bg-background/40 p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ShimmerField />
          <ShimmerField />
          <ShimmerField />
          <ShimmerField />
          <ShimmerField />
          <ShimmerField />
          <ShimmerField className="col-span-full border-t border-border/40 pt-5" isTall />
        </div>

        <div className="space-y-6 rounded-xl border border-dashed border-border/70 bg-muted/20 p-4">
          <div className="space-y-2">
            <Shimmer className="h-4 w-32 rounded-full" />
            <Shimmer className="h-3 w-full max-w-lg rounded-full" />
          </div>

          <ShimmerMediaSection />
          <ShimmerMediaSection />
          <ShimmerMediaSection />
          <ShimmerMediaSection />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Shimmer className="h-10 w-24 rounded-md" />
          <Shimmer className="h-10 w-28 rounded-md" />
        </div>
      </div>
    </div>
  );
}
