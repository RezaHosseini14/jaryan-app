'use client';

import { usePathname, useRouter } from 'next/navigation';

import {
  Dropdown,
  DropdownCaret,
  DropdownFooter,
  DropdownHeader,
  DropdownItem,
  DropdownLabel,
  DropdownSection,
} from '@/components/ui/dropdown';
import { ShimmerUserCard } from '@/components/ui/shimmer';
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
      <div className="rounded-2xl border border-border/50 bg-background/30">
        <ShimmerUserCard className="rounded-2xl" />
      </div>
    );
  }

  if (isError || !userProfile) {
    return (
      <div className="rounded-2xl border border-border/50 bg-background/30 p-3">
        <p className="mb-2 text-xs text-muted-foreground">{t('common.profileLoadError')}</p>
        <div className="flex gap-1.5">
          <button
            type="button"
            className="flex-1 rounded-xl bg-primary-soft px-2 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
            onClick={() => {
              void refetch();
            }}
          >
            {t('common.tryAgain')}
          </button>
          <button
            type="button"
            className="flex-1 rounded-xl bg-primary px-2 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            disabled={isLoggingOut}
            onClick={() => logout()}
          >
            {isLoggingOut ? t('auth.loggingOut') : t('auth.logout')}
          </button>
        </div>
      </div>
    );
  }

  const fullName = `${userProfile.firstName} ${userProfile.lastName}`.trim();
  const roleLabel = t(`roles.${userProfile.role.name}`, userProfile.role.name);

  return (
    <div className="rounded-2xl border border-border/50 bg-background/30">
      <Dropdown
        position="end-bottom"
        offset={8}
        className="w-full"
        contentClassName="w-64"
        trigger={({ isOpen, triggerProps }) => (
          <button
            type="button"
            {...triggerProps}
            className={cn(
              'flex w-full items-center gap-3 rounded-2xl p-3 text-start transition-colors',
              'hover:bg-primary-soft/80',
              isOpen && 'bg-primary-soft/80',
            )}
            aria-label={isOpen ? t('common.closeUserMenu') : t('common.openUserMenu')}
          >
            <UserAvatar firstName={userProfile.firstName} lastName={userProfile.lastName} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">
                {fullName}
              </span>
              <span className="block truncate text-xs font-medium text-accent">{roleLabel}</span>
            </span>
            <DropdownCaret isOpen={isOpen} className="text-base" />
          </button>
        )}
      >
        <DropdownHeader>
          <p className="truncate text-sm font-semibold text-foreground">{fullName}</p>
          <p className="truncate text-xs text-muted-foreground">{userProfile.email}</p>
          <p className="mt-1 truncate text-xs font-medium text-accent">{roleLabel}</p>
        </DropdownHeader>

        <DropdownSection>
          <div>
            <DropdownLabel>{t('common.language')}</DropdownLabel>
            <div className="grid grid-cols-3 gap-1.5">
              {LOCALES.map((item) => (
                <DropdownItem
                  key={item}
                  isActive={locale === item}
                  className="justify-center px-2 py-1.5 text-xs"
                  onClick={() => {
                    router.push(replaceLocaleInPathname(pathname, item as TLocale));
                  }}
                >
                  {LOCALE_LABELS[item]}
                </DropdownItem>
              ))}
            </div>
          </div>

          <div>
            <DropdownLabel>{t('common.theme')}</DropdownLabel>
            <div className="grid grid-cols-2 gap-1.5">
              <DropdownItem
                isActive={themeMode === 'light'}
                className={cn(
                  'justify-center px-2 py-1.5 text-xs',
                  themeMode === 'light' && 'bg-accent text-accent-foreground hover:bg-accent-hover',
                )}
                onClick={() => dispatch(setTheme('light'))}
              >
                {t('common.light')}
              </DropdownItem>
              <DropdownItem
                isActive={themeMode === 'dark'}
                className={cn(
                  'justify-center px-2 py-1.5 text-xs',
                  themeMode === 'dark' && 'bg-accent text-accent-foreground hover:bg-accent-hover',
                )}
                onClick={() => dispatch(setTheme('dark'))}
              >
                {t('common.dark')}
              </DropdownItem>
            </div>
          </div>
        </DropdownSection>

        <DropdownFooter>
          <DropdownItem
            className="justify-center bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
            disabled={isLoggingOut}
            onClick={() => logout()}
          >
            {isLoggingOut ? t('auth.loggingOut') : t('auth.logout')}
          </DropdownItem>
        </DropdownFooter>
      </Dropdown>
    </div>
  );
}
