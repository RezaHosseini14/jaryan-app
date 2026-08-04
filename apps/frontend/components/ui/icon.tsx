import { cn } from '@/lib/utils';

export type IconName =
  | 'widget-2-bold'
  | 'widget-2-outline'
  | 'calendar-bold'
  | 'calendar-bold-duotone'
  | 'calendar-outline'
  | 'box-bold'
  | 'box-outline'
  | 'wallet-money-bold'
  | 'wallet-money-outline'
  | 'settings-bold'
  | 'settings-outline'
  | 'alt-arrow-down-bold'
  | 'clipboard-list-bold'
  | 'clipboard-list-bold-duotone'
  | 'clipboard-list-outline'
  | 'pen-new-square-bold'
  | 'pen-new-square-bold-duotone'
  | 'trash-bin-trash-bold'
  | 'upload-minimalistic-bold'
  | 'upload-minimalistic-bold-duotone'
  | 'archive-bold'
  | 'eye-bold'
  | 'eye-closed-bold'
  | 'users-group-rounded-bold'
  | 'users-group-rounded-bold-duotone'
  | 'users-group-rounded-outline'
  | 'gallery-bold'
  | 'gallery-bold-duotone'
  | 'video-library-bold-duotone'
  | 'music-library-2-bold-duotone'
  | 'map-point-bold'
  | 'share-bold-duotone'
  | 'sun-bold-duotone'
  | 'moon-bold-duotone'
  | 'global-bold-duotone'
  | 'check-circle-bold'
  | 'close-circle-bold';

export function Icon({
  name,
  className,
}: {
  readonly name: IconName;
  readonly className?: string;
}) {
  return (
    <span className={cn('icon', `icon--solar--${name}`, className)} aria-hidden="true" />
  );
}
