'use client';

import Link from 'next/link';

import { Icon, type IconName } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

interface ISidebarNavLinkProps {
  readonly href: string;
  readonly label: string;
  readonly iconName: IconName;
  readonly isActive: boolean;
}

export function SidebarNavLink({
  href,
  label,
  iconName,
  isActive,
}: ISidebarNavLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-200',
        isActive
          ? 'bg-background/90 text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_20px_rgba(0,107,63,0.08)] ring-1 ring-primary/10 dark:bg-white/[0.07] dark:shadow-[0_8px_24px_rgba(0,0,0,0.25)] dark:ring-white/10'
          : 'text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.04]',
      )}
    >
      {isActive && (
        <span
          className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-accent"
          aria-hidden="true"
        />
      )}

      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200',
          isActive
            ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25'
            : 'bg-transparent text-muted-foreground group-hover:bg-primary/8 group-hover:text-primary',
        )}
      >
        <Icon name={iconName} className="text-[1.15rem]" />
      </span>

      <span
        className={cn(
          'min-w-0 flex-1 truncate text-[13px] tracking-tight',
          isActive ? 'font-semibold text-foreground' : 'font-medium',
        )}
      >
        {label}
      </span>

      {isActive && (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_22%,transparent)]"
          aria-hidden="true"
        />
      )}
    </Link>
  );
}
