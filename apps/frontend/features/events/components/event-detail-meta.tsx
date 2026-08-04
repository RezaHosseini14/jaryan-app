import type { ReactNode } from 'react';

import { Icon, type IconName } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

interface IEventDetailMetaItemProps {
  readonly icon: IconName;
  readonly label: string;
  readonly value: ReactNode;
  readonly className?: string;
}

function EventDetailMetaItem({ icon, label, value, className }: IEventDetailMetaItemProps) {
  return (
    <div className={cn('event-meta-tile flex gap-3 p-4', className)}>
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon name={icon} className="text-lg" />
      </span>
      <div className="min-w-0 space-y-1">
        <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </dt>
        <dd className="text-sm font-semibold leading-relaxed text-foreground">{value}</dd>
      </div>
    </div>
  );
}

interface IEventDetailMetaProps {
  readonly startDateLabel: string;
  readonly endDateLabel: string;
  readonly locationLabel: string;
  readonly organizerLabel: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly location: string | null;
  readonly organizerName: string | null;
  readonly className?: string;
}

export function EventDetailMeta({
  startDateLabel,
  endDateLabel,
  locationLabel,
  organizerLabel,
  startDate,
  endDate,
  location,
  organizerName,
  className,
}: IEventDetailMetaProps) {
  return (
    <dl className={cn('grid gap-3 sm:grid-cols-2', className)}>
      <EventDetailMetaItem icon="calendar-bold" label={startDateLabel} value={startDate} />
      <EventDetailMetaItem icon="calendar-bold" label={endDateLabel} value={endDate} />
      <EventDetailMetaItem
        icon="map-point-bold"
        label={locationLabel}
        value={location ?? '—'}
        className={organizerName ? undefined : 'sm:col-span-2'}
      />
      {organizerName ? (
        <EventDetailMetaItem icon="users-group-rounded-bold" label={organizerLabel} value={organizerName} />
      ) : null}
    </dl>
  );
}
