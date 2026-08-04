import { SetMetadata } from '@nestjs/common';

import type { IAbilityRequirement } from '@jaryan/shared';

export const ABILITY_KEY = 'ability';

export const CheckAbility = (...requirements: ReadonlyArray<IAbilityRequirement>) =>
  SetMetadata(ABILITY_KEY, requirements);
