'use client';

import { usePathname, useRouter } from 'next/navigation';

import {
  Dropdown,
  DropdownFooter,
  DropdownHeader,
  DropdownItem,
  DropdownLabel,
  DropdownSection,
  DropdownSeparator,
} from '@/components/ui/dropdown';
import { Icon } from '@/components/ui/icon';
import { ShimmerCircle } from '@/components/ui/shimmer';
import { UserAvatar } from '@/components/ui/user-avatar';
import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { useCurrentUser } from '@/features/auth/hooks/use-current-user';
import { useLogout } from '@/features/auth/hooks/use-logout';
import { LOCALES, LOCALE_LABELS, type TLocale } from '@/lib/i18n/config';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { replaceLocaleInPathname } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setTheme } from '@/store/slices/theme-slice';

export function UserProfileMenu() {
  const { t, locale } = useTranslations();
  const { isSessionReady, isAuthenticated } = useAuthSession();
  const { data: userProfile, isPending, isError, refetch } = useCurrentUser();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.theme.mode);
  const pathname = usePathname();
  const router = useRouter();

  if (!isSessionReady || (isAuthenticated && isPending)) {
    return (
      <div
        className="flex items-center gap-2.5 rounded-full pe-3 ps-1 py-1"
        aria-busy="true"
        aria-live="polite"
      >
        <ShimmerCircle size="sm" className="h-9 w-9" />
        <div className="hidden min-w-0 flex-col gap-1.5 sm:flex">
          <span className="block h-3 w-20 animate-pulse rounded-full bg-muted" />
          <span className="block h-2.5 w-14 animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    );
  }

  if (isError || !userProfile) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-background/40 px-3 py-2">
        <p className="max-w-28 truncate text-xs text-muted-foreground">
          {t('common.profileLoadError')}
        </p>
        <button
          type="button"
          className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
          onClick={() => {
            void refetch();
          }}
        >
          {t('common.tryAgain')}
        </button>
      </div>
    );
  }

  const fullName = `${userProfile.firstName} ${userProfile.lastName}`.trim();
  const roleLabel = t(`roles.${userProfile.role.name}`, userProfile.role.name);

  return (
    <Dropdown
      position="bottom-end"
      offset={10}
      closeOnSelect={false}
      hasCaret={false}
      contentClassName="user-menu-panel w-[17.5rem]"
      trigger={({ isOpen, triggerProps, caret }) => (
        <button
          type="button"
          dir="ltr"
          {...triggerProps}
          className={cn(
            'group flex items-center gap-2.5 rounded-full pe-2.5 ps-1 py-1 text-start transition-all duration-200',
            'hover:bg-primary-soft/70',
            'focus-visible:outline-none',
            isOpen && 'bg-primary-soft/80',
          )}
          aria-label={isOpen ? t('common.closeUserMenu') : t('common.openUserMenu')}
        >
          <UserAvatar
            firstName={userProfile.firstName}
            lastName={userProfile.lastName}
            className={cn(
              'h-9 w-9 text-xs transition-transform duration-200',
              'group-hover:scale-[1.03]',
            )}
          />
          <span className="hidden min-w-0 sm:block" dir="auto">
            <span className="block max-w-[8.5rem] truncate text-sm font-semibold leading-tight text-foreground">
              {fullName}
            </span>
            <span className="block max-w-[8.5rem] truncate text-[11px] font-medium leading-tight text-muted-foreground">
              {roleLabel}
            </span>
          </span>
          {caret}
        </button>
      )}
    >
      <DropdownHeader className="border-border/30 bg-transparent bg-gradient-to-b from-primary-soft/45 to-transparent px-4 pb-3.5 pt-4">
        <div className="flex items-start gap-3">
          <UserAvatar
            firstName={userProfile.firstName}
            lastName={userProfile.lastName}
            className="h-11 w-11 ring-2 ring-primary/25"
          />
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="truncate text-sm font-semibold tracking-tight text-foreground">
              {fullName}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{userProfile.email}</p>
            <span className="mt-2 inline-flex max-w-full truncate rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
              {roleLabel}
            </span>
          </div>
        </div>
      </DropdownHeader>

      <DropdownSection className="space-y-3.5 p-3.5">
        <div>
          <DropdownLabel className="mb-1.5 flex items-center gap-1.5 px-0.5">
            <Icon name="global-bold-duotone" className="text-sm" />
            {t('common.language')}
          </DropdownLabel>
          <div
            className="grid grid-cols-3 gap-0.5 rounded-xl bg-muted/70 p-0.5"
            role="group"
            aria-label={t('common.language')}
          >
            {LOCALES.map((item) => {
              const isActive = locale === item;

              return (
                <button
                  key={item}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  className={cn(
                    'rounded-[0.625rem] px-2 py-1.5 text-xs font-medium transition-all duration-150',
                    isActive
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  onClick={() => {
                    if (!isActive) {
                      router.push(replaceLocaleInPathname(pathname, item as TLocale));
                    }
                  }}
                >
                  {LOCALE_LABELS[item]}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <DropdownLabel className="mb-1.5 flex items-center gap-1.5 px-0.5">
            <Icon
              name={themeMode === 'light' ? 'sun-bold-duotone' : 'moon-bold-duotone'}
              className="text-sm"
            />
            {t('common.theme')}
          </DropdownLabel>
          <div
            className="grid grid-cols-2 gap-0.5 rounded-xl bg-muted/70 p-0.5"
            role="group"
            aria-label={t('common.theme')}
          >
            <button
              type="button"
              role="menuitemradio"
              aria-checked={themeMode === 'light'}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-[0.625rem] px-2 py-1.5 text-xs font-medium transition-all duration-150',
                themeMode === 'light'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
              onClick={() => dispatch(setTheme('light'))}
            >
              <Icon name="sun-bold-duotone" className="text-sm" />
              {t('common.light')}
            </button>
            <button
              type="button"
              role="menuitemradio"
              aria-checked={themeMode === 'dark'}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-[0.625rem] px-2 py-1.5 text-xs font-medium transition-all duration-150',
                themeMode === 'dark'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
              onClick={() => dispatch(setTheme('dark'))}
            >
              <Icon name="moon-bold-duotone" className="text-sm" />
              {t('common.dark')}
            </button>
          </div>
        </div>
      </DropdownSection>

      <DropdownSeparator />

      <DropdownFooter className="bg-transparent p-2">
        <DropdownItem
          isDestructive
          className="justify-center rounded-xl py-2.5 text-sm font-medium"
          disabled={isLoggingOut}
          onClick={() => logout()}
        >
          {isLoggingOut ? t('auth.loggingOut') : t('auth.logout')}
        </DropdownItem>
      </DropdownFooter>
    </Dropdown>
  );
}
