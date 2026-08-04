import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

import type { StorageDriver } from '@/config/storage.config';

import type {
  IStorageGetRange,
  IStorageGetResult,
  IStorageProvider,
  IStoragePutInput,
} from './storage.interface';

const MINIO_INIT_TIMEOUT_MS = 3_000;

@Injectable()
export class MinioStorageProvider implements IStorageProvider, OnModuleInit {
  private readonly logger = new Logger(MinioStorageProvider.name);
  private readonly client: Minio.Client;
  private readonly bucket: string;

  constructor(private readonly configService: ConfigService) {
    const endpoint = this.configService.get<string>('minio.endpoint', 'localhost');
    const port = this.configService.get<number>('minio.port', 9000);
    const accessKey = this.configService.get<string>('minio.accessKey', 'jaryan');
    const secretKey = this.configService.get<string>('minio.secretKey', 'jaryan-secret-key');
    const useSsl = this.configService.get<boolean>('minio.useSsl', false);
    this.bucket = this.configService.get<string>('minio.bucket', 'jaryan-media');

    this.client = new Minio.Client({
      endPoint: endpoint,
      port,
      useSSL: useSsl,
      accessKey,
      secretKey,
    });
  }

  async onModuleInit(): Promise<void> {
    const driver = this.configService.get<StorageDriver>('storage.driver', 'minio');

    // Still registered when STORAGE_DRIVER=local — skip remote calls so bootstrap does not hang.
    if (driver !== 'minio') {
      return;
    }

    try {
      await Promise.race([
        this.ensureBucket(),
        new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(new Error(`timed out after ${MINIO_INIT_TIMEOUT_MS}ms`));
          }, MINIO_INIT_TIMEOUT_MS);
        }),
      ]);
    } catch (error) {
      this.logger.warn(
        `MinIO bucket initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async ensureBucket(): Promise<void> {
    const bucketExists = await this.client.bucketExists(this.bucket);

    if (!bucketExists) {
      await this.client.makeBucket(this.bucket);
    }
  }

  async putObject(input: IStoragePutInput): Promise<void> {
    await this.client.putObject(this.bucket, input.key, input.buffer, input.size, {
      'Content-Type': input.mimeType,
    });
  }

  async getObject(key: string, range?: IStorageGetRange): Promise<IStorageGetResult> {
    if (range) {
      const length = range.end - range.start + 1;
      const stream = await this.client.getPartialObject(this.bucket, key, range.start, length);
      const stat = await this.client.statObject(this.bucket, key);
      const mimeType =
        typeof stat.metaData?.['content-type'] === 'string'
          ? stat.metaData['content-type']
          : 'application/octet-stream';

      return {
        stream,
        size: length,
        mimeType,
      };
    }

    const stream = await this.client.getObject(this.bucket, key);
    const stat = await this.client.statObject(this.bucket, key);
    const mimeType =
      typeof stat.metaData?.['content-type'] === 'string'
        ? stat.metaData['content-type']
        : 'application/octet-stream';

    return {
      stream,
      size: stat.size,
      mimeType,
    };
  }

  async deleteObject(key: string): Promise<void> {
    try {
      await this.client.removeObject(this.bucket, key);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: string }).code === 'NotFound'
      ) {
        return;
      }

      throw error;
    }
  }
}
