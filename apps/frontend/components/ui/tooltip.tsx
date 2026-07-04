import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type TooltipSide = 'top' | 'bottom';

interface ITooltipProps {
  readonly content: string;
  readonly children: ReactNode;
  readonly className?: string;
  readonly side?: TooltipSide;
}

export function Tooltip({
  content,
  children,
  className,
  side = 'top',
}: ITooltipProps) {
  return (
    <span className={cn('group/tooltip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-opacity',
          'group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100',
          side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
        )}
      >
        {content}
      </span>
    </span>
  );
}
