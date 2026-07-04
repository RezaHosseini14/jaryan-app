'use client';

import { useMutation } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';

import type { ILoginInput } from '@jaryan/shared';

import { authService } from '@/features/auth/services/auth.service';
import { DEFAULT_LOCALE, isLocale, type TLocale } from '@/lib/i18n/config';
import { withLocale } from '@/lib/i18n/paths';
import { getApiErrorMessage } from '@/services/api-client';

export function useLogin() {
  const router = useRouter();
  const params = useParams<{ locale?: string }>();
  const locale: TLocale =
    params.locale && isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;

  return useMutation({
    mutationFn: (credentials: ILoginInput) => authService.login(credentials),
    onSuccess: () => {
      router.push(withLocale(locale, '/dashboard'));
    },
  });
}

export function useLoginErrorMessage(error: unknown): string | null {
  if (!error) return null;
  return getApiErrorMessage(error);
}
