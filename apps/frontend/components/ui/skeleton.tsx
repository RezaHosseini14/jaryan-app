import { Shimmer } from '@/components/ui/shimmer';
import { cn } from '@/lib/utils';

interface ISkeletonProps {
  readonly className?: string;
}

/**
 * @deprecated Prefer `Shimmer` from `@/components/ui/shimmer`.
 * Kept for backward compatibility; uses the shared shimmer effect.
 */
export function Skeleton({ className }: ISkeletonProps) {
  return <Shimmer className={cn(className)} />;
}
