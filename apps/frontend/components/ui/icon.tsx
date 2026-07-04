import { cn } from '@/lib/utils';

export type IconName =
  | 'overview'
  | 'events'
  | 'inventory'
  | 'accounting'
  | 'settings'
  | 'caret'
  | 'audit'
  | 'edit'
  | 'delete'
  | 'publish'
  | 'archive'
  | 'eye'
  | 'eye-closed'
  | 'users';

interface IIconProps {
  readonly name: IconName;
  readonly className?: string;
}

/**
 * Iconify Solar icons (bold) via CSS mask — no packages.
 *
 * @example
 * <Icon name="events" className="text-primary text-lg" />
 */
export function Icon({ name, className }: IIconProps) {
  return (
    <span
      className={cn('jaryan-icon', `jaryan-icon-${name}`, className)}
      aria-hidden="true"
    />
  );
}
