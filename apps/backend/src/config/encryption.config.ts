import { registerAs } from '@nestjs/config';

import { isEncryptionEnabledFlag } from '@jaryan/shared';

export const encryptionConfig = registerAs('encryption', () => ({
  // Temporarily hard-off regardless of env; flip back when re-enabling pipeline.
  enabled: false && isEncryptionEnabledFlag(process.env.API_ENCRYPTION_ENABLED),
  key: process.env.API_ENCRYPTION_KEY ?? '',
}));
