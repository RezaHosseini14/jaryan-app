import { createReadStream } from 'fs';
import { mkdir, stat, unlink, writeFile } from 'fs/promises';
import { dirname, join } from 'path';

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { StorageDriver } from '@/config/storage.config';

import type {
  IStorageGetRange,
  IStorageGetResult,
  IStorageProvider,
  IStoragePutInput,
} from './storage.interface';

const EXTENSION_TO_MIME: Readonly<Record<string, string>> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.weba': 'audio/webm',
};

@Injectable()
export class LocalFilesystemStorageProvider implements IStorageProvider, OnModuleInit {
  private readonly logger = new Logger(LocalFilesystemStorageProvider.name);
  private readonly storageRoot: string;

  constructor(private readonly configService: ConfigService) {
    const configuredPath = this.configService.get<string>('storage.localPath', 'storage');
    this.storageRoot = join(process.cwd(), configuredPath);
  }

  async onModuleInit(): Promise<void> {
    const driver = this.configService.get<StorageDriver>('storage.driver', 'local');

    if (driver !== 'local') {
      return;
    }

    try {
      await this.ensureBucket();
      this.logger.log(`Local media storage ready at ${this.storageRoot}`);
    } catch (error) {
      this.logger.warn(
        `Local media storage initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async ensureBucket(): Promise<void> {
    await mkdir(this.storageRoot, { recursive: true });
  }

  async putObject(input: IStoragePutInput): Promise<void> {
    const filePath = this.resolveFilePath(input.key);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, input.buffer);
  }

  async getObject(key: string, range?: IStorageGetRange): Promise<IStorageGetResult> {
    const filePath = this.resolveFilePath(key);
    const fileStat = await stat(filePath);
    const extension = key.slice(key.lastIndexOf('.')).toLowerCase();
    const mimeType = EXTENSION_TO_MIME[extension] ?? 'application/octet-stream';

    if (range) {
      const chunkSize = range.end - range.start + 1;

      return {
        stream: createReadStream(filePath, { start: range.start, end: range.end }),
        size: chunkSize,
        mimeType,
      };
    }

    return {
      stream: createReadStream(filePath),
      size: fileStat.size,
      mimeType,
    };
  }

  async deleteObject(key: string): Promise<void> {
    const filePath = this.resolveFilePath(key);

    try {
      await unlink(filePath);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: string }).code === 'ENOENT'
      ) {
        return;
      }

      throw error;
    }
  }

  private resolveFilePath(key: string): string {
    return join(this.storageRoot, key);
  }
}
