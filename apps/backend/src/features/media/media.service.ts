import { extname } from 'path';

import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Media } from '@prisma/client';

import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_UPLOAD_SIZE_BYTES,
  type IMedia,
  type MediaType,
} from '@jaryan/shared';

import { MediaRepository } from './media.repository';
import { MinioStorageProvider } from './storage/minio-storage.provider';
import { STORAGE_PROVIDER, type IStorageProvider } from './storage/storage.interface';

const MIME_TO_EXTENSION: Readonly<Record<string, string>> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

@Injectable()
export class MediaService {
  constructor(
    private readonly mediaRepository: MediaRepository,
    @Inject(STORAGE_PROVIDER)
    private readonly storageProvider: IStorageProvider,
    private readonly minioStorageProvider: MinioStorageProvider,
  ) {}

  async uploadImage(
    file: Express.Multer.File,
    uploadedById: string,
  ): Promise<IMedia> {
    this.validateImageFile(file);

    await this.ensureStorageReady();

    const extension = this.resolveExtension(file);
    const filename = `${randomUUID()}${extension}`;
    const now = new Date();
    const storagePath = `media/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${filename}`;

    await this.storageProvider.putObject({
      key: storagePath,
      buffer: file.buffer,
      mimeType: file.mimetype,
      size: file.size,
    });

    const mediaRecord = await this.mediaRepository.create({
      filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      extension,
      path: storagePath,
      type: 'image',
      uploadedById,
    });

    return this.mapMedia(mediaRecord);
  }

  async getContent(id: string) {
    const mediaRecord = await this.mediaRepository.findById(id);

    if (!mediaRecord) {
      throw new NotFoundException('Media not found');
    }

    const content = await this.storageProvider.getObject(mediaRecord.path);

    return {
      stream: content.stream,
      mimeType: content.mimeType || mediaRecord.mimeType,
      size: content.size,
      originalName: mediaRecord.originalName,
    };
  }

  private validateImageFile(file: Express.Multer.File): void {
    if (!file || !file.buffer || file.size === 0) {
      throw new BadRequestException('No file uploaded');
    }

    if (file.size > MAX_IMAGE_UPLOAD_SIZE_BYTES) {
      throw new BadRequestException('File exceeds maximum allowed size');
    }

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.mimetype as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
      )
    ) {
      throw new BadRequestException('Unsupported file type');
    }
  }

  private resolveExtension(file: Express.Multer.File): string {
    const mappedExtension = MIME_TO_EXTENSION[file.mimetype];

    if (mappedExtension) {
      return mappedExtension;
    }

    const extension = extname(file.originalname).toLowerCase();
    return extension.length > 0 ? extension : '.bin';
  }

  private async ensureStorageReady(): Promise<void> {
    try {
      await this.minioStorageProvider.ensureBucket();
    } catch {
      throw new ServiceUnavailableException('Media storage is unavailable');
    }
  }

  private mapMedia(record: Media): IMedia {
    return {
      id: record.id,
      filename: record.filename,
      originalName: record.originalName,
      mimeType: record.mimeType,
      size: record.size,
      extension: record.extension,
      path: record.path,
      type: record.type as MediaType,
      uploadedById: record.uploadedById,
      duration: record.duration,
      width: record.width,
      height: record.height,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }
}
