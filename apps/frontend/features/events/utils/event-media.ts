import type { IEvent, IEventMediaSummary } from '@jaryan/shared';

export interface IGroupedEventMedia {
  readonly coverImage: IEventMediaSummary | null;
  readonly images: ReadonlyArray<IEventMediaSummary>;
  readonly videos: ReadonlyArray<IEventMediaSummary>;
  readonly audio: ReadonlyArray<IEventMediaSummary>;
  readonly hasMedia: boolean;
}

export function groupEventMedia(event: IEvent): IGroupedEventMedia {
  const coverImage = event.coverImage;
  const coverImageId = event.coverImageId;
  const mediaItems = event.media ?? [];

  const images = mediaItems.filter(
    (mediaItem) => mediaItem.type === 'image' && mediaItem.id !== coverImageId,
  );
  const videos = mediaItems.filter((mediaItem) => mediaItem.type === 'video');
  const audio = mediaItems.filter((mediaItem) => mediaItem.type === 'audio');

  return {
    coverImage,
    images,
    videos,
    audio,
    hasMedia: Boolean(coverImage) || images.length > 0 || videos.length > 0 || audio.length > 0,
  };
}
