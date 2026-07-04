import { SetMetadata } from '@nestjs/common';

import { OWNERSHIP_KEY, type IOwnershipConfig } from '../constants/ownership-metadata';

export const RequireOwnership = (config: IOwnershipConfig) =>
  SetMetadata(OWNERSHIP_KEY, config);
