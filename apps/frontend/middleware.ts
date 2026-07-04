import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { REFRESH_TOKEN_COOKIE } from '@jaryan/shared';

import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/config';

const PUBLIC_FILE = /\.(.*)$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const pathnameSegments = pathname.split('/').filter(Boolean);
  const pathnameLocale = pathnameSegments[0];
  const hasValidLocale = pathnameLocale ? isLocale(pathnameLocale) : false;

  if (!hasValidLocale) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname =
      pathname === '/' ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;
    return NextResponse.redirect(redirectUrl);
  }

  const locale = pathnameLocale;
  const pathWithoutLocale = `/${pathnameSegments.slice(1).join('/')}`.replace(/\/$/, '') || '/';
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE);
  const isDashboardRoute =
    pathWithoutLocale === '/dashboard' || pathWithoutLocale.startsWith('/dashboard/');

  // Only block dashboard when there is no refresh cookie.
  // Do NOT auto-redirect login -> dashboard based on cookie presence;
  // an invalid cookie would cause an infinite refresh loop.
  if (isDashboardRoute && !refreshToken) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = `/${locale}/login`;
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
