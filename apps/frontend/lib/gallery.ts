import { formatMediaDisplayName } from '@/lib/media-display';
import { resolveMediaContentUrl } from '@/lib/media-url';

export interface IGallerySlide {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}

interface IMediaLike {
  readonly id: string;
  readonly originalName: string;
}

export function toGallerySlideFromMedia(media: IMediaLike): IGallerySlide {
  const displayName = formatMediaDisplayName(media.originalName);

  return {
    id: media.id,
    src: resolveMediaContentUrl(media.id),
    alt: displayName,
    caption: displayName,
  };
}

export function toGallerySlidesFromMedia(
  mediaItems: ReadonlyArray<IMediaLike>,
): ReadonlyArray<IGallerySlide> {
  return mediaItems.map((mediaItem) => toGallerySlideFromMedia(mediaItem));
}
