import {
  ENCRYPTION_ALGORITHM,
  ENCRYPTION_AUTH_TAG_BYTES,
  ENCRYPTION_HEADER,
  ENCRYPTION_IV_BYTES,
  ENCRYPTION_KEY_BYTES,
  ENCRYPTION_VERSION,
} from '../constants';

import type { IEncryptedEnvelope } from '../types/encryption';

function getSubtleCrypto(): SubtleCrypto {
  const cryptoApi = globalThis.crypto;

  if (!cryptoApi?.subtle) {
    throw new Error('Web Crypto API is not available');
  }

  return cryptoApi.subtle;
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }

  let binary = '';

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(value, 'base64'));
  }

  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function decodeEncryptionKey(keyBase64: string): Uint8Array {
  const trimmedKey = keyBase64.trim();
  const keyBytes = base64ToBytes(trimmedKey);

  if (keyBytes.length !== ENCRYPTION_KEY_BYTES) {
    throw new Error(`Encryption key must decode to ${ENCRYPTION_KEY_BYTES} bytes`);
  }

  return keyBytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function importEncryptionKey(keyBase64: string): Promise<CryptoKey> {
  const keyBytes = decodeEncryptionKey(keyBase64);

  return getSubtleCrypto().importKey(
    'raw',
    toArrayBuffer(keyBytes),
    { name: ENCRYPTION_ALGORITHM, length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function isEncryptedEnvelope(value: unknown): value is IEncryptedEnvelope {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const envelope = value as Partial<IEncryptedEnvelope>;

  return (
    envelope.v === ENCRYPTION_VERSION &&
    typeof envelope.iv === 'string' &&
    envelope.iv.length > 0 &&
    typeof envelope.payload === 'string' &&
    envelope.payload.length > 0
  );
}

export function isEncryptionEnabledFlag(value: string | undefined): boolean {
  if (!value) {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === 'true' || normalized === '1' || normalized === 'yes';
}

export async function encryptPayload(
  plaintext: string,
  keyBase64: string,
): Promise<IEncryptedEnvelope> {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(ENCRYPTION_IV_BYTES));
  const key = await importEncryptionKey(keyBase64);
  const encodedPlaintext = new TextEncoder().encode(plaintext);
  const ciphertext = await getSubtleCrypto().encrypt(
    { name: ENCRYPTION_ALGORITHM, iv },
    key,
    encodedPlaintext,
  );

  return {
    v: ENCRYPTION_VERSION,
    iv: bytesToBase64(iv),
    payload: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptPayload(
  envelope: IEncryptedEnvelope,
  keyBase64: string,
): Promise<string> {
  if (!isEncryptedEnvelope(envelope)) {
    throw new Error('Invalid encrypted envelope');
  }

  const key = await importEncryptionKey(keyBase64);
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.payload);

  if (ciphertext.length <= ENCRYPTION_AUTH_TAG_BYTES) {
    throw new Error('Encrypted payload is too short');
  }

  const decrypted = await getSubtleCrypto().decrypt(
    { name: ENCRYPTION_ALGORITHM, iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(ciphertext),
  );

  return new TextDecoder().decode(decrypted);
}

export async function encryptJson<TData>(
  value: TData,
  keyBase64: string,
): Promise<IEncryptedEnvelope> {
  return encryptPayload(JSON.stringify(value), keyBase64);
}

export async function decryptJson<TData>(
  envelope: IEncryptedEnvelope,
  keyBase64: string,
): Promise<TData> {
  const plaintext = await decryptPayload(envelope, keyBase64);
  return JSON.parse(plaintext) as TData;
}

export { ENCRYPTION_HEADER };
