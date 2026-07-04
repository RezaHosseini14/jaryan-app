import { SetMetadata } from '@nestjs/common';

import { ROLES_KEY } from '../constants/roles-metadata';

export const RequireRoles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
