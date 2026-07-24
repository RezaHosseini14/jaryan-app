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
  | 'users'
  | 'gallery'
  | 'gallery-bold-duotone'
  | 'video'
  | 'videos-bold-duotone'
  | 'audio'
  | 'audios-bold-duotone'
  | 'location'
  | 'share-bold-duotone'
  | 'sun-bold-duotone'
  | 'moon-bold-duotone'
  | 'global-bold-duotone'
  | 'check'
  | 'close';
export function Icon({
  name,
  className,
}: {
  readonly name: IconName;
  readonly className?: string;
}) {
  return (
    <span className={cn('jaryan-icon', `jaryan-icon-${name}`, className)} aria-hidden="true" />
  );
}
