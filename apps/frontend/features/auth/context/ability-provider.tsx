'use client';

import {
  AbilityProvider as CaslAbilityProvider,
  Can as CaslCan,
  useAbility,
} from '@casl/react';
import { useMemo, type ReactNode } from 'react';

import { createAppAbility } from '@jaryan/shared';

import { useCurrentUser } from '@/features/auth/hooks/use-current-user';

import type { AppAbility } from '@jaryan/shared';

const defaultAbility = createAppAbility({
  id: '',
  role: 'USER',
  permissions: [],
});

export const Can = CaslCan;
export const CanAccess = CaslCan;

interface IAbilityProviderProps {
  readonly children: ReactNode;
}

export function AbilityProvider({ children }: IAbilityProviderProps) {
  const { data: currentUser } = useCurrentUser();

  const ability = useMemo(() => {
    if (!currentUser) {
      return defaultAbility;
    }

    return createAppAbility({
      id: currentUser.id,
      role: currentUser.role.name,
      permissions: currentUser.role.permissions,
    });
  }, [currentUser]);

  return <CaslAbilityProvider value={ability}>{children}</CaslAbilityProvider>;
}

export function useAppAbility(): AppAbility {
  return useAbility() as AppAbility;
}
