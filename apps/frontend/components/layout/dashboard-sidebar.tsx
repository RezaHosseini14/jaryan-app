'use client';

import { useMemo } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { BrandLogo } from '@/components/layout/brand-logo';
import { SidebarNavLink } from '@/components/layout/sidebar-nav-link';
import { UserProfileMenu } from '@/components/layout/user-profile-menu';
import type { IconName } from '@/components/ui/icon';
import { useAppAbility } from '@/features/auth/hooks/use-app-ability';
import { getLocaleDirection } from '@/lib/i18n/config';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleSidebar } from '@/store/slices/sidebar-slice';

function isSidebarLinkActive(pathname: string, href: string, isExact: boolean): boolean {
  if (isExact) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const isSidebarOpen = useAppSelector((state) => state.sidebar.isOpen);
  const { t, locale } = useTranslations();
  const direction = getLocaleDirection(locale);
  const ability = useAppAbility();
  const canManageUsers = ability.can('read', 'User');
  const canManageRoles = ability.can('manageRoles', 'User');
  const canManageInventory = ability.can('read', 'Asset');

  const sidebarLinks = useMemo(() => {
    const links: Array<{
      readonly href: string;
      readonly label: string;
      readonly iconName: IconName;
      readonly isExact: boolean;
    }> = [
      {
        href: withLocale(locale, '/dashboard'),
        label: t('nav.overview'),
        iconName: 'widget-2-outline',
        isExact: true,
      },
      {
        href: withLocale(locale, '/dashboard/events'),
        label: t('nav.events'),
        iconName: 'calendar-outline',
        isExact: false,
      },
    ];

    if (canManageInventory) {
      links.push({
        href: withLocale(locale, '/dashboard/inventory'),
        label: t('nav.inventory'),
        iconName: 'box-outline',
        isExact: false,
      });
    }

    links.push({
      href: withLocale(locale, '/dashboard/accounting'),
      label: t('nav.accounting'),
      iconName: 'wallet-money-outline',
      isExact: false,
    });

    if (canManageUsers) {
      links.push({
        href: withLocale(locale, '/dashboard/users'),
        label: t('nav.users'),
        iconName: 'users-group-rounded-outline',
        isExact: false,
      });
    }

    if (canManageRoles) {
      links.push({
        href: withLocale(locale, '/dashboard/roles'),
        label: t('nav.roles'),
        iconName: 'settings-outline',
        isExact: false,
      });
    }

    links.push(
      {
        href: withLocale(locale, '/dashboard/settings'),
        label: t('nav.settings'),
        iconName: 'settings-outline',
        isExact: false,
      },
      {
        href: withLocale(locale, '/dashboard/audit-logs'),
        label: t('nav.auditLogs'),
        iconName: 'clipboard-list-outline',
        isExact: false,
      },
    );

    return links;
  }, [canManageInventory, canManageRoles, canManageUsers, locale, t]);

  const mobileHiddenClass =
    direction === 'rtl' ? 'max-md:translate-x-[120%]' : 'max-md:-translate-x-[120%]';

  return (
    <>
      {isSidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-brand-ink/30 backdrop-blur-[2px] md:hidden"
          aria-label={t('common.toggleSidebar')}
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <button
        type="button"
        className="glass-panel fixed start-4 top-4 z-50 rounded-2xl p-2.5 md:hidden"
        onClick={() => dispatch(toggleSidebar())}
        aria-label={t('common.toggleSidebar')}
      >
        <span className="sr-only">{t('common.toggleSidebar')}</span>
        &#9776;
      </button>

      <aside
        className={cn(
          'glass-panel fixed bottom-3 start-3 top-3 z-40 flex w-[16.5rem] flex-col rounded-3xl transition-transform duration-300 md:bottom-4 md:start-4 md:top-4 md:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : mobileHiddenClass,
        )}
        aria-label={t('nav.dashboardNavigation')}
      >
        <div className="flex h-16 shrink-0 items-center px-4 pt-1">
          <Link
            href={withLocale(locale, '/dashboard')}
            className="flex items-center"
            aria-label={t('common.brand')}
          >
            <BrandLogo />
          </Link>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-3">
          {sidebarLinks.map((link) => (
            <SidebarNavLink
              key={link.href}
              href={link.href}
              label={link.label}
              iconName={link.iconName}
              isActive={isSidebarLinkActive(pathname, link.href, link.isExact)}
            />
          ))}
        </nav>

        <div className="px-2 pb-2"></div>
      </aside>
    </>
  );
}

export function DashboardTopBar() {
  const { t } = useTranslations();

  return (
    <header className="glass-panel flex h-14 shrink-0 items-center justify-between rounded-3xl px-5 md:h-16 md:px-6">
      <div className="text-sm font-medium text-muted-foreground">{t('dashboard.adminLabel')}</div>

      <UserProfileMenu />
    </header>
  );
}
