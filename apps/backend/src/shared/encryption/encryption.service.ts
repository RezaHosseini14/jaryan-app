import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  type CipherGCM,
  type DecipherGCM,
} from 'crypto';

import {
  ENCRYPTION_AUTH_TAG_BYTES,
  ENCRYPTION_IV_BYTES,
  ENCRYPTION_KEY_BYTES,
  ENCRYPTION_VERSION,
  decryptJson,
  encryptJson,
  isEncryptedEnvelope,
  type IEncryptedEnvelope,
} from '@jaryan/shared';

@Injectable()
export class EncryptionService implements OnModuleInit {
  private isEnabled: boolean;
  private keyBuffer: Buffer | null = null;

  constructor(private readonly configService: ConfigService) {
    this.isEnabled = this.configService.get<boolean>('encryption.enabled') ?? false;
  }

  onModuleInit(): void {
    const keyBase64 = this.configService.get<string>('encryption.key') ?? '';

    if (!keyBase64.trim()) {
      if (this.isEnabled) {
        throw new Error('API_ENCRYPTION_ENABLED is true but API_ENCRYPTION_KEY is missing');
      }

      return;
    }

    this.keyBuffer = this.decodeKey(keyBase64);
  }

  isEncryptionEnabled(): boolean {
    // Temporarily force-off — middleware/interceptor also unwired in app.module.
    return false;
  }

  isEncryptionKeyConfigured(): boolean {
    return this.keyBuffer !== null;
  }

  setEnabled(enabled: boolean): void {
    if (enabled && !this.keyBuffer) {
      throw new BadRequestException(
        'Cannot enable API encryption because API_ENCRYPTION_KEY is not configured',
      );
    }

    this.isEnabled = enabled;
  }

  getKeyBase64(): string {
    return this.configService.get<string>('encryption.key') ?? '';
  }

  encryptJson<TData>(value: TData): IEncryptedEnvelope {
    const plaintext = JSON.stringify(value);
    return this.encryptPlaintext(plaintext);
  }

  decryptJson<TData>(envelope: IEncryptedEnvelope): TData {
    const plaintext = this.decryptPlaintext(envelope);
    return JSON.parse(plaintext) as TData;
  }

  async encryptJsonAsync<TData>(value: TData): Promise<IEncryptedEnvelope> {
    return encryptJson(value, this.getKeyBase64());
  }

  async decryptJsonAsync<TData>(envelope: IEncryptedEnvelope): Promise<TData> {
    return decryptJson<TData>(envelope, this.getKeyBase64());
  }

  encryptPlaintext(plaintext: string): IEncryptedEnvelope {
    const keyBuffer = this.requireKeyBuffer();
    const iv = randomBytes(ENCRYPTION_IV_BYTES);
    const cipher = createCipheriv('aes-256-gcm', keyBuffer, iv) as CipherGCM;
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    const payload = Buffer.concat([ciphertext, authTag]);

    return {
      v: ENCRYPTION_VERSION,
      iv: iv.toString('base64'),
      payload: payload.toString('base64'),
    };
  }

  decryptPlaintext(envelope: IEncryptedEnvelope): string {
    if (!isEncryptedEnvelope(envelope)) {
      throw new Error('Invalid encrypted envelope');
    }

    const keyBuffer = this.requireKeyBuffer();
    const iv = Buffer.from(envelope.iv, 'base64');
    const payload = Buffer.from(envelope.payload, 'base64');

    if (payload.length <= ENCRYPTION_AUTH_TAG_BYTES) {
      throw new Error('Encrypted payload is too short');
    }

    const authTag = payload.subarray(payload.length - ENCRYPTION_AUTH_TAG_BYTES);
    const ciphertext = payload.subarray(0, payload.length - ENCRYPTION_AUTH_TAG_BYTES);
    const decipher = createDecipheriv('aes-256-gcm', keyBuffer, iv) as DecipherGCM;
    decipher.setAuthTag(authTag);

    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
  }

  private decodeKey(keyBase64: string): Buffer {
    const keyBuffer = Buffer.from(keyBase64.trim(), 'base64');

    if (keyBuffer.length !== ENCRYPTION_KEY_BYTES) {
      throw new Error(`API_ENCRYPTION_KEY must decode to ${ENCRYPTION_KEY_BYTES} bytes`);
    }

    return keyBuffer;
  }

  private requireKeyBuffer(): Buffer {
    if (!this.keyBuffer) {
      throw new Error('Encryption key is not initialized');
    }

    return this.keyBuffer;
  }
}
