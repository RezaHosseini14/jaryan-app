'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';

import { authKeys } from '@/features/auth/hooks/auth-keys';
import { authService } from '@/features/auth/services/auth.service';
import { DEFAULT_LOCALE, isLocale, type TLocale } from '@/lib/i18n/config';
import { withLocale } from '@/lib/i18n/paths';

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useParams<{ locale?: string }>();
  const locale: TLocale =
    params.locale && isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authKeys.all });
      router.push(withLocale(locale, '/login'));
    },
  });
}
