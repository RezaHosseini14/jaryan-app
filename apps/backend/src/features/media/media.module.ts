import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { StorageDriver } from '@/config/storage.config';

import { MediaController } from './media.controller';
import { MediaRepository } from './media.repository';
import { MediaService } from './media.service';
import { LocalFilesystemStorageProvider } from './storage/local-filesystem-storage.provider';
import { MinioStorageProvider } from './storage/minio-storage.provider';
import { STORAGE_PROVIDER } from './storage/storage.interface';

@Module({
  controllers: [MediaController],
  providers: [
    MediaService,
    MediaRepository,
    MinioStorageProvider,
    LocalFilesystemStorageProvider,
    {
      provide: STORAGE_PROVIDER,
      useFactory: (
        configService: ConfigService,
        minioStorageProvider: MinioStorageProvider,
        localFilesystemStorageProvider: LocalFilesystemStorageProvider,
      ) => {
        const driver = configService.get<StorageDriver>('storage.driver', 'minio');
        return driver === 'local' ? localFilesystemStorageProvider : minioStorageProvider;
      },
      inject: [ConfigService, MinioStorageProvider, LocalFilesystemStorageProvider],
    },
  ],
  exports: [MediaService, MediaRepository],
})
export class MediaModule {}
