import {
  Shimmer,
  ShimmerList,
} from '@/components/ui/shimmer';
import { cn } from '@/lib/utils';

interface IDashboardOverviewSkeletonProps {
  readonly className?: string;
  readonly 'aria-label'?: string;
}

type TShimmerStagger = 1 | 2 | 3 | 4 | 5;

export function DashboardStatCardSkeleton({
  stagger,
}: {
  readonly stagger: TShimmerStagger;
}) {
  return (
    <div
      className="flex h-full min-h-[4.5rem] items-stretch gap-2.5 rounded-2xl border border-border/60 bg-background/50 p-3 sm:min-h-[5rem] sm:gap-3 sm:p-4"
      aria-hidden="true"
    >
      <Shimmer
        className="aspect-square min-h-10 shrink-0 self-stretch rounded-lg sm:min-h-11 sm:rounded-xl"
        stagger={stagger}
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1.5">
        <Shimmer className="h-6 w-12 rounded-md sm:h-7 sm:w-14" stagger={stagger} />
        <Shimmer className="h-3.5 w-full max-w-[10rem] rounded-full" stagger={stagger} />
      </div>
      <Shimmer className="h-7 w-7 shrink-0 self-center rounded-full sm:h-8 sm:w-8" stagger={stagger} />
    </div>
  );
}

function QuickActionSkeleton({ stagger }: { readonly stagger: TShimmerStagger }) {
  return (
    <Shimmer
      className="h-11 w-36 rounded-xl sm:w-40"
      stagger={stagger}
      aria-hidden="true"
    />
  );
}

export function DashboardOverviewPanelSkeleton({
  titleWidth,
  stagger,
}: {
  readonly titleWidth: string;
  readonly stagger: TShimmerStagger;
}) {
  return (
    <section
      className="rounded-2xl border border-border/60 bg-background/40 p-5"
      aria-hidden="true"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Shimmer className="h-8 w-8 rounded-lg" stagger={stagger} />
          <Shimmer className={cn('h-4 rounded-full', titleWidth)} stagger={stagger} />
        </div>
        <Shimmer className="h-3 w-16 rounded-full" stagger={stagger} />
      </div>
      <ShimmerList count={4} />
    </section>
  );
}

export function DashboardQuickActionsSkeleton() {
  return (
    <div className="flex flex-wrap gap-3" aria-hidden="true">
      <QuickActionSkeleton stagger={1} />
      <QuickActionSkeleton stagger={2} />
      <QuickActionSkeleton stagger={3} />
      <QuickActionSkeleton stagger={4} />
    </div>
  );
}

function ModuleCardSkeleton({ stagger }: { readonly stagger: TShimmerStagger }) {
  return (
    <div
      className="flex items-start gap-4 rounded-2xl border border-border/60 bg-background/40 p-4"
      aria-hidden="true"
    >
      <Shimmer className="h-10 w-10 shrink-0 rounded-xl" stagger={stagger} />
      <div className="min-w-0 flex-1 space-y-2">
        <Shimmer className="h-4 w-28 rounded-full" stagger={stagger} />
        <Shimmer className="h-3 w-full rounded-full" stagger={stagger} />
        <Shimmer className="h-3 w-4/5 rounded-full" stagger={stagger} />
      </div>
    </div>
  );
}

export function DashboardOverviewSkeleton({
  className,
  'aria-label': ariaLabel,
}: IDashboardOverviewSkeletonProps) {
  return (
    <div
      className={cn('space-y-8', className)}
      aria-busy="true"
      aria-live="polite"
      aria-label={ariaLabel}
    >
      <section aria-hidden="true">
        <div className="mb-4 flex items-center gap-2">
          <Shimmer className="h-4 w-4 rounded" stagger={1} />
          <Shimmer className="h-3.5 w-24 rounded-full" stagger={2} />
        </div>
        <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 min-[1536px]:grid-cols-4">
          <DashboardStatCardSkeleton stagger={1} />
          <DashboardStatCardSkeleton stagger={2} />
          <DashboardStatCardSkeleton stagger={3} />
          <DashboardStatCardSkeleton stagger={4} />
        </div>
      </section>

      <section aria-hidden="true">
        <div className="mb-4 flex items-center gap-2">
          <Shimmer className="h-4 w-4 rounded" stagger={1} />
          <Shimmer className="h-3.5 w-28 rounded-full" stagger={2} />
        </div>
        <DashboardQuickActionsSkeleton />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardOverviewPanelSkeleton titleWidth="w-32" stagger={1} />
        <DashboardOverviewPanelSkeleton titleWidth="w-28" stagger={2} />
      </div>

      <section aria-hidden="true">
        <div className="mb-4 flex items-center gap-2">
          <Shimmer className="h-4 w-4 rounded" stagger={1} />
          <Shimmer className="h-3.5 w-20 rounded-full" stagger={2} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ModuleCardSkeleton stagger={1} />
          <ModuleCardSkeleton stagger={2} />
          <ModuleCardSkeleton stagger={3} />
        </div>
      </section>
    </div>
  );
}
