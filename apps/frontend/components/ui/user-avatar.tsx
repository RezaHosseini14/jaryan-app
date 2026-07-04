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
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground ring-2 ring-accent ring-offset-2 ring-offset-card',
        className,
      )}
      aria-hidden="true"
    >
      {getInitials(firstName, lastName)}
    </div>
  );
}
