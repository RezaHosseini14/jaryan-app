import { SetMetadata } from '@nestjs/common';

import { SKIP_ENCRYPTION_KEY } from '../constants/encryption-metadata';

export const SkipEncryption = () => SetMetadata(SKIP_ENCRYPTION_KEY, true);
