import { registerAs } from '@nestjs/config';

import { isEncryptionEnabledFlag } from '@jaryan/shared';

export const encryptionConfig = registerAs('encryption', () => ({
  enabled: isEncryptionEnabledFlag(process.env.API_ENCRYPTION_ENABLED),
  key: process.env.API_ENCRYPTION_KEY ?? '',
}));
