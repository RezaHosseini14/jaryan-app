import { cn } from '@/lib/utils';

interface IUserAvatarProps {
  readonly firstName: string;
  readonly lastName: string;
  readonly className?: string;
}

function getInitials(firstName: string, lastName: string): string {
  const firstInitial = firstName.trim().charAt(0);
  const lastInitial = lastName.trim().charAt(0);
  return `${firstInitial}${lastInitial}`.toUpperCase() || '?';
}

export function UserAvatar({ firstName, lastName, className }: IUserAvatarProps) {
  return (
    <div
      className={cn(
        'grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold leading-none text-primary-foreground',
        className,
      )}
      aria-hidden="true"
    >
      <span className="translate-y-px">{getInitials(firstName, lastName)}</span>
    </div>
  );
}
