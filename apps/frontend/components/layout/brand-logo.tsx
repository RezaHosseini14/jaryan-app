import Image from 'next/image';

import { cn } from '@/lib/utils';

interface IBrandLogoProps {
  readonly className?: string;
  readonly imageClassName?: string;
  readonly priority?: boolean;
}

export function BrandLogo({
  className,
  imageClassName,
  priority = false,
}: IBrandLogoProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg px-2 py-1.5',
        // White logo text needs a dark plate on light surfaces
        'dark:px-0 dark:py-0',
        className,
      )}
    >
      <Image
        src="/images/jaryan-logo.png"
        alt="Jaryan"
        width={180}
        height={54}
        priority={priority}
        className={cn('h-9 w-auto object-contain', imageClassName)}
      />
    </span>
  );
}
