import { Module } from '@nestjs/common';

import { MediaController } from './media.controller';
import { MediaRepository } from './media.repository';
import { MediaService } from './media.service';
import { MinioStorageProvider } from './storage/minio-storage.provider';
import { STORAGE_PROVIDER } from './storage/storage.interface';

@Module({
  controllers: [MediaController],
  providers: [
    MediaService,
    MediaRepository,
    MinioStorageProvider,
    {
      provide: STORAGE_PROVIDER,
      useExisting: MinioStorageProvider,
    },
  ],
  exports: [MediaService, MediaRepository],
})
export class MediaModule {}
