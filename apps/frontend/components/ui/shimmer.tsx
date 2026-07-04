import { cn } from '@/lib/utils';

interface IShimmerProps {
  readonly className?: string;
  readonly stagger?: 1 | 2 | 3 | 4 | 5;
}

const STAGGER_CLASS: Record<NonNullable<IShimmerProps['stagger']>, string> = {
  1: 'shimmer-stagger-1',
  2: 'shimmer-stagger-2',
  3: 'shimmer-stagger-3',
  4: 'shimmer-stagger-4',
  5: 'shimmer-stagger-5',
};

/**
 * Base shimmer block — soft gradient sheen with optional stagger.
 */
export function Shimmer({ className, stagger }: IShimmerProps) {
  return (
    <div
      className={cn(
        'shimmer rounded-xl',
        stagger ? STAGGER_CLASS[stagger] : undefined,
        className,
      )}
      aria-hidden="true"
    />
  );
}

interface IShimmerCircleProps {
  readonly size?: 'sm' | 'md' | 'lg' | 'xl';
  readonly className?: string;
  readonly stagger?: 1 | 2 | 3 | 4 | 5;
}

const CIRCLE_SIZES: Record<NonNullable<IShimmerCircleProps['size']>, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-14 w-14',
};

/**
 * Circular shimmer — avatars, icons, badges.
 */
export function ShimmerCircle({
  size = 'md',
  className,
  stagger,
}: IShimmerCircleProps) {
  return (
    <Shimmer
      stagger={stagger}
      className={cn('shrink-0 rounded-full', CIRCLE_SIZES[size], className)}
    />
  );
}

interface IShimmerTextProps {
  readonly lines?: number;
  readonly className?: string;
  readonly lineClassName?: string;
  readonly lastLineWidth?: string;
  readonly isStaggered?: boolean;
}

/**
 * Multi-line text shimmer with cascade stagger.
 */
export function ShimmerText({
  lines = 2,
  className,
  lineClassName,
  lastLineWidth = 'w-3/5',
  isStaggered = true,
}: IShimmerTextProps) {
  return (
    <div className={cn('flex w-full flex-col gap-2.5', className)} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => {
        const isLastLine = index === lines - 1;
        const stagger = isStaggered
          ? ((Math.min(index + 1, 5) as 1 | 2 | 3 | 4 | 5))
          : undefined;

        return (
          <Shimmer
            key={`shimmer-line-${index}`}
            stagger={stagger}
            className={cn(
              'h-3.5 rounded-full',
              isLastLine && lines > 1 ? lastLineWidth : 'w-full',
              lineClassName,
            )}
          />
        );
      })}
    </div>
  );
}

interface IShimmerUserCardProps {
  readonly className?: string;
}

/**
 * Preset: avatar + name + role (sidebar / profile cards).
 */
export function ShimmerUserCard({ className }: IShimmerUserCardProps) {
  return (
    <div
      className={cn('flex items-center gap-3 p-4', className)}
      aria-busy="true"
      aria-live="polite"
    >
      <ShimmerCircle size="md" stagger={1} />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <Shimmer stagger={2} className="h-4 w-28 rounded-full" />
        <Shimmer stagger={3} className="h-3 w-20 rounded-full" />
      </div>
    </div>
  );
}

interface IShimmerCardProps {
  readonly className?: string;
  readonly hasMedia?: boolean;
  readonly lines?: number;
}

/**
 * Preset: elevated card-style content block.
 */
export function ShimmerCard({
  className,
  hasMedia = false,
  lines = 3,
}: IShimmerCardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border/60 bg-card/40 p-4 shadow-sm backdrop-blur-sm',
        className,
      )}
      aria-busy="true"
    >
      {hasMedia && (
        <Shimmer stagger={1} className="mb-4 h-36 w-full rounded-2xl" />
      )}
      <ShimmerText lines={lines} />
    </div>
  );
}

interface IShimmerListProps {
  readonly count?: number;
  readonly className?: string;
}

/**
 * Preset: list of user-row placeholders.
 */
export function ShimmerList({ count = 3, className }: IShimmerListProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)} aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={`shimmer-list-item-${index}`}
          className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card/30 p-3"
        >
          <ShimmerCircle
            size="md"
            stagger={((index % 5) + 1) as 1 | 2 | 3 | 4 | 5}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Shimmer
              stagger={((index % 5) + 1) as 1 | 2 | 3 | 4 | 5}
              className="h-3.5 w-2/3 rounded-full"
            />
            <Shimmer
              stagger={((index % 5) + 1) as 1 | 2 | 3 | 4 | 5}
              className="h-3 w-1/3 rounded-full"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
