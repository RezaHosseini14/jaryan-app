import {
  decryptJson,
  encryptJson,
  ENCRYPTION_HEADER,
  isEncryptedEnvelope,
  isEncryptionEnabledFlag,
  type IEncryptedEnvelope,
} from '@jaryan/shared';

const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_API_ENCRYPTION_KEY ?? '';
const ENV_ENCRYPTION_ENABLED = isEncryptionEnabledFlag(
  process.env.NEXT_PUBLIC_API_ENCRYPTION_ENABLED,
);

/** Temporarily force-off until payload encryption is re-enabled in app.module. */
const IS_ENCRYPTION_TEMPORARILY_DISABLED = true;

let runtimeEncryptionEnabled: boolean | null = null;

export function isApiEncryptionEnabled(): boolean {
  if (IS_ENCRYPTION_TEMPORARILY_DISABLED) {
    return false;
  }

  const isEnabled = runtimeEncryptionEnabled ?? ENV_ENCRYPTION_ENABLED;
  return isEnabled && ENCRYPTION_KEY.trim().length > 0;
}

export function setApiEncryptionEnabled(enabled: boolean): void {
  runtimeEncryptionEnabled = enabled;
}

export function getEncryptionHeaderName(): string {
  return ENCRYPTION_HEADER;
}

export async function encryptRequestBody<TBody>(body: TBody): Promise<IEncryptedEnvelope> {
  return encryptJson(body, ENCRYPTION_KEY);
}

export async function decryptResponseBody<TData>(body: unknown): Promise<TData> {
  if (!isEncryptedEnvelope(body)) {
    return body as TData;
  }

  if (!ENCRYPTION_KEY.trim()) {
    throw new Error('Encrypted API response received but NEXT_PUBLIC_API_ENCRYPTION_KEY is missing');
  }

  return decryptJson<TData>(body, ENCRYPTION_KEY);
}

export function isEncryptedResponseBody(body: unknown): boolean {
  return isEncryptedEnvelope(body);
}

export function shouldEncryptRequestBody(
  body: unknown,
  contentType?: string,
  method?: string,
): boolean {
  if (!isApiEncryptionEnabled()) {
    return false;
  }

  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    return false;
  }

  if (contentType?.includes('multipart/form-data')) {
    return false;
  }

  const normalizedMethod = method?.toLowerCase();

  if (
    normalizedMethod === 'post' ||
    normalizedMethod === 'put' ||
    normalizedMethod === 'patch'
  ) {
    return true;
  }

  return body !== undefined && body !== null;
}
