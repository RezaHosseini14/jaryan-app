'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { BrandLogo } from '@/components/layout/brand-logo';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

export function PublicHeader() {
  const pathname = usePathname();
  const { t, locale } = useTranslations();

  const navLinks = [
    { href: withLocale(locale, '/'), label: t('nav.home') },
    { href: withLocale(locale, '/events'), label: t('nav.events') },
    { href: withLocale(locale, '/articles'), label: t('nav.articles') },
    { href: withLocale(locale, '/about'), label: t('nav.about') },
  ] as const;

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={withLocale(locale, '/')}
          className="flex items-center"
          aria-label={t('common.brand')}
        >
          <BrandLogo priority />
        </Link>
        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label={t('nav.mainNavigation')}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'relative text-sm font-medium transition-colors hover:text-primary',
                pathname === link.href ? 'text-primary' : 'text-muted-foreground',
                pathname === link.href &&
                  'after:absolute after:-bottom-1 after:start-0 after:h-0.5 after:w-full after:rounded-full after:bg-accent',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            href={withLocale(locale, '/login')}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent-hover"
          >
            {t('nav.dashboard')}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  const { t } = useTranslations();

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {t('common.brand')}. {t('footer.rights')}
        </p>
      </div>
    </footer>
  );
}
