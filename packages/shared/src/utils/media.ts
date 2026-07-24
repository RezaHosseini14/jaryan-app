import {
  ALLOWED_AUDIO_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_AUDIO_UPLOAD_SIZE_BYTES,
  MAX_IMAGE_UPLOAD_SIZE_BYTES,
  MAX_VIDEO_UPLOAD_SIZE_BYTES,
  MEDIA_TYPES,
} from '../constants';

import type { MediaType } from '../types/event';

const EXTENSION_TO_MIME: Readonly<Record<string, string>> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.weba': 'audio/webm',
};

const GENERIC_UPLOAD_MIME_TYPES = new Set(['', 'application/octet-stream', 'binary/octet-stream']);

const MOJIBAKE_PATTERN = /[ÃØÙÚÛÂÊÎÔÛà-ÿ]/;
const RTL_SCRIPT_PATTERN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

export function normalizeMediaFilename(filename: string): string {
  const trimmedFilename = filename.trim();

  if (!trimmedFilename) {
    return trimmedFilename;
  }

  if (trimmedFilename.includes('%')) {
    try {
      const decodedFilename = decodeURIComponent(trimmedFilename);

      if (decodedFilename && decodedFilename !== trimmedFilename) {
        return decodedFilename;
      }
    } catch {
      // Keep the original filename when URI decoding fails.
    }
  }

  const decodedFromLatin1 = Buffer.from(trimmedFilename, 'latin1').toString('utf8');
  const shouldPreferDecodedFilename =
    RTL_SCRIPT_PATTERN.test(decodedFromLatin1) &&
    (!RTL_SCRIPT_PATTERN.test(trimmedFilename) || MOJIBAKE_PATTERN.test(trimmedFilename));

  if (shouldPreferDecodedFilename && !decodedFromLatin1.includes('\uFFFD')) {
    return decodedFromLatin1;
  }

  return trimmedFilename;
}

export function resolveMimeTypeFromUpload(mimeType: string, filename: string): string {
  const normalizedMimeType = mimeType.trim().toLowerCase();

  if (
    !GENERIC_UPLOAD_MIME_TYPES.has(normalizedMimeType) &&
    resolveMediaTypeFromMime(normalizedMimeType)
  ) {
    return normalizedMimeType;
  }

  const extensionIndex = filename.lastIndexOf('.');

  if (extensionIndex === -1) {
    return normalizedMimeType;
  }

  const extension = filename.slice(extensionIndex).toLowerCase();
  return EXTENSION_TO_MIME[extension] ?? normalizedMimeType;
}

export function resolveMediaTypeFromMime(mimeType: string): MediaType | null {
  const normalizedMimeType = mimeType.trim().toLowerCase();

  if (
    ALLOWED_IMAGE_MIME_TYPES.includes(
      normalizedMimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    return MEDIA_TYPES.IMAGE;
  }

  if (
    ALLOWED_VIDEO_MIME_TYPES.includes(
      normalizedMimeType as (typeof ALLOWED_VIDEO_MIME_TYPES)[number],
    )
  ) {
    return MEDIA_TYPES.VIDEO;
  }

  if (
    ALLOWED_AUDIO_MIME_TYPES.includes(
      normalizedMimeType as (typeof ALLOWED_AUDIO_MIME_TYPES)[number],
    )
  ) {
    return MEDIA_TYPES.AUDIO;
  }

  return null;
}

export function isAllowedEventMediaMimeType(mimeType: string): boolean {
  return resolveMediaTypeFromMime(mimeType) !== null;
}

export function getMaxUploadSizeBytesForMediaType(mediaType: MediaType): number {
  switch (mediaType) {
    case MEDIA_TYPES.IMAGE:
      return MAX_IMAGE_UPLOAD_SIZE_BYTES;
    case MEDIA_TYPES.VIDEO:
      return MAX_VIDEO_UPLOAD_SIZE_BYTES;
    case MEDIA_TYPES.AUDIO:
      return MAX_AUDIO_UPLOAD_SIZE_BYTES;
    default:
      return MAX_IMAGE_UPLOAD_SIZE_BYTES;
  }
}

export function getMaxUploadSizeBytesForMimeType(mimeType: string): number {
  const mediaType = resolveMediaTypeFromMime(mimeType);

  if (!mediaType) {
    return MAX_IMAGE_UPLOAD_SIZE_BYTES;
  }

  return getMaxUploadSizeBytesForMediaType(mediaType);
}
