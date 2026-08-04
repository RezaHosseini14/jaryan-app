import { extname } from 'path';

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Media } from '@prisma/client';
import type { Response } from 'express';

import {
  getMaxUploadSizeBytesForMimeType,
  isAdminRole,
  isAllowedEventMediaMimeType,
  normalizeMediaFilename,
  resolveMediaTypeFromMime,
  resolveMimeTypeFromUpload,
  type IMedia,
  type IMediaUploadBatchData,
  type IMediaUploadItemResult,
  type MediaType,
} from '@jaryan/shared';

import { MediaRepository } from './media.repository';
import {
  STORAGE_PROVIDER,
  type IStorageGetRange,
  type IStorageProvider,
} from './storage/storage.interface';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

const MIME_TO_EXTENSION: Readonly<Record<string, string>> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'audio/mpeg': '.mp3',
  'audio/mp4': '.m4a',
  'audio/wav': '.wav',
  'audio/ogg': '.ogg',
  'audio/webm': '.weba',
};

@Injectable()
export class MediaService {
  constructor(
    private readonly mediaRepository: MediaRepository,
    @Inject(STORAGE_PROVIDER)
    private readonly storageProvider: IStorageProvider,
  ) {}

  async uploadMedia(
    file: Express.Multer.File,
    uploadedById: string,
    submittedOriginalName?: string,
  ): Promise<IMedia> {
    const batchResult = await this.uploadMediaFiles(
      [file],
      uploadedById,
      submittedOriginalName ? [submittedOriginalName] : [],
    );

    const uploadedMedia = batchResult.succeeded[0];

    if (uploadedMedia) {
      return uploadedMedia;
    }

    const failureMessage = batchResult.failures[0]?.message ?? 'Upload failed';
    throw new BadRequestException(failureMessage);
  }

  async uploadMediaFiles(
    files: ReadonlyArray<Express.Multer.File>,
    uploadedById: string,
    submittedOriginalNames: ReadonlyArray<string> = [],
  ): Promise<IMediaUploadBatchData> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    await this.ensureStorageReady();

    const items: IMediaUploadItemResult[] = [];

    for (const [index, file] of files.entries()) {
      const submittedOriginalName = submittedOriginalNames[index];
      const originalName = this.resolveOriginalName(file, submittedOriginalName);

      try {
        const media = await this.persistMediaFile(file, uploadedById, submittedOriginalName);
        items.push({
          originalName: media.originalName,
          media,
          message: null,
        });
      } catch (error: unknown) {
        items.push({
          originalName,
          media: null,
          message: this.extractUploadErrorMessage(error),
        });
      }
    }

    const succeeded = items
      .filter((item): item is IMediaUploadItemResult & { media: IMedia } => item.media !== null)
      .map((item) => item.media);

    const failures = items
      .filter((item) => item.media === null)
      .map((item) => ({
        originalName: item.originalName,
        message: item.message ?? 'Upload failed',
      }));

    return { items, succeeded, failures };
  }

  async deleteMedia(id: string, actor: IAuthenticatedUser): Promise<void> {
    const mediaRecord = await this.mediaRepository.findById(id);

    if (!mediaRecord) {
      throw new NotFoundException('Media not found');
    }

    if (!isAdminRole(actor.role) && mediaRecord.uploadedById !== actor.id) {
      throw new ForbiddenException('You can only delete media you uploaded');
    }

    const blockingReferenceCount = await this.mediaRepository.countBlockingReferences(id);

    if (blockingReferenceCount > 0) {
      throw new ConflictException('Media is in use and cannot be deleted');
    }

    try {
      await this.storageProvider.deleteObject(mediaRecord.path);
    } catch {
      throw new ServiceUnavailableException('Media storage is unavailable');
    }

    await this.mediaRepository.softDeleteWithUnlink(id);
  }

  async streamContent(id: string, rangeHeader: string | undefined, response: Response): Promise<void> {
    const mediaRecord = await this.mediaRepository.findById(id);

    if (!mediaRecord) {
      throw new NotFoundException('Media not found');
    }

    const fullContent = await this.storageProvider.getObject(mediaRecord.path);
    const mimeType = fullContent.mimeType || mediaRecord.mimeType;
    const totalSize = fullContent.size;

    response.setHeader('Accept-Ranges', 'bytes');
    response.setHeader('Cache-Control', 'public, max-age=86400');
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(mediaRecord.originalName)}"`,
    );

    if (!rangeHeader) {
      response.setHeader('Content-Type', mimeType);
      response.setHeader('Content-Length', totalSize);
      fullContent.stream.pipe(response);
      return;
    }

    const range = this.parseRangeHeader(rangeHeader, totalSize);

    if (!range) {
      response.setHeader('Content-Type', mimeType);
      response.setHeader('Content-Length', totalSize);
      fullContent.stream.pipe(response);
      return;
    }

    const rangedContent = await this.storageProvider.getObject(mediaRecord.path, range);
    const chunkSize = range.end - range.start + 1;

    response.status(206);
    response.setHeader('Content-Type', mimeType);
    response.setHeader('Content-Length', chunkSize);
    response.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${totalSize}`);
    fullContent.stream.destroy();
    rangedContent.stream.pipe(response);
  }

  private validateMediaFile(
    file: Express.Multer.File,
    submittedOriginalName?: string,
  ): MediaType {
    if (!file || !file.buffer || file.size === 0) {
      throw new BadRequestException('No file uploaded');
    }

    const originalName = this.resolveOriginalName(file, submittedOriginalName);
    const resolvedMimeType = resolveMimeTypeFromUpload(file.mimetype, originalName);

    if (!isAllowedEventMediaMimeType(resolvedMimeType)) {
      throw new BadRequestException('Unsupported file type');
    }

    const mediaType = resolveMediaTypeFromMime(resolvedMimeType);

    if (!mediaType) {
      throw new BadRequestException('Unsupported file type');
    }

    const maxSizeBytes = getMaxUploadSizeBytesForMimeType(resolvedMimeType);

    if (file.size > maxSizeBytes) {
      throw new BadRequestException('File exceeds maximum allowed size');
    }

    return mediaType;
  }

  private async persistMediaFile(
    file: Express.Multer.File,
    uploadedById: string,
    submittedOriginalName?: string,
  ): Promise<IMedia> {
    const mediaType = this.validateMediaFile(file, submittedOriginalName);
    const originalName = this.resolveOriginalName(file, submittedOriginalName);
    const extension = this.resolveExtension(file, originalName);
    const filename = `${randomUUID()}${extension}`;
    const now = new Date();
    const storagePath = `media/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${filename}`;
    const resolvedMimeType = resolveMimeTypeFromUpload(file.mimetype, originalName);

    await this.storageProvider.putObject({
      key: storagePath,
      buffer: file.buffer,
      mimeType: resolvedMimeType,
      size: file.size,
    });

    const mediaRecord = await this.mediaRepository.create({
      filename,
      originalName,
      mimeType: resolvedMimeType,
      size: file.size,
      extension,
      path: storagePath,
      type: mediaType,
      uploadedById,
    });

    return this.mapMedia(mediaRecord);
  }

  private extractUploadErrorMessage(error: unknown): string {
    if (error instanceof HttpException) {
      const response = error.getResponse();

      if (typeof response === 'string') {
        return response;
      }

      if (typeof response === 'object' && response !== null && 'message' in response) {
        const message = (response as { message: string | string[] }).message;
        return Array.isArray(message) ? message.join(', ') : message;
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'Upload failed';
  }

  private parseRangeHeader(rangeHeader: string, totalSize: number): IStorageGetRange | null {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());

    if (!match || totalSize <= 0) {
      return null;
    }

    const startPart = match[1];
    const endPart = match[2];

    let start = startPart ? Number.parseInt(startPart, 10) : 0;
    let end = endPart ? Number.parseInt(endPart, 10) : totalSize - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= totalSize) {
      return null;
    }

    end = Math.min(end, totalSize - 1);

    return { start, end };
  }

  private resolveOriginalName(
    file: Express.Multer.File,
    submittedOriginalName?: string,
  ): string {
    const preferredName =
      typeof submittedOriginalName === 'string' && submittedOriginalName.trim().length > 0
        ? submittedOriginalName.trim()
        : file.originalname;

    return normalizeMediaFilename(preferredName);
  }

  private resolveExtension(file: Express.Multer.File, originalName: string): string {
    const resolvedMimeType = resolveMimeTypeFromUpload(file.mimetype, originalName);
    const mappedExtension = MIME_TO_EXTENSION[resolvedMimeType];

    if (mappedExtension) {
      return mappedExtension;
    }

    const extension = extname(originalName).toLowerCase();
    return extension.length > 0 ? extension : '.bin';
  }

  private async ensureStorageReady(): Promise<void> {
    try {
      await this.storageProvider.ensureBucket();
    } catch {
      throw new ServiceUnavailableException('Media storage is unavailable');
    }
  }

  private mapMedia(record: Media): IMedia {
    return {
      id: record.id,
      filename: record.filename,
      originalName: normalizeMediaFilename(record.originalName),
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
