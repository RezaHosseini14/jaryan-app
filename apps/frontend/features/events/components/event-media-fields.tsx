'use client';

import { useRef, useState, type RefObject } from 'react';

import type { MediaType } from '@jaryan/shared';
import {
  AUDIO_UPLOAD_ACCEPT,
  IMAGE_UPLOAD_ACCEPT,
  resolveMediaTypeFromMime,
  resolveMimeTypeFromUpload,
  VIDEO_UPLOAD_ACCEPT,
} from '@jaryan/shared';

import { AudioWavePlayer } from '@/components/ui/audio-wave-player';
import { VideoPlayer } from '@/components/ui/video-player';
import { Button } from '@/components/ui/button';
import { ImageLightboxGallery } from '@/components/ui/image-lightbox-gallery';
import { useDeleteMedia } from '@/features/media/hooks/use-delete-media';
import { mediaService } from '@/features/media/services/media.service';
import { toGallerySlideFromMedia, toGallerySlidesFromMedia } from '@/lib/gallery';
import { formatMediaDisplayName } from '@/lib/media-display';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { resolveMediaContentUrl } from '@/lib/media-url';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/services/api-client';

export interface IMediaPreviewItem {
  readonly id: string;
  readonly originalName: string;
  readonly type: MediaType;
  readonly mimeType?: string;
}

interface IEventMediaFieldsProps {
  readonly coverImageId: string | null;
  readonly coverImage: IMediaPreviewItem | null;
  readonly imageItems: ReadonlyArray<IMediaPreviewItem>;
  readonly videoItems: ReadonlyArray<IMediaPreviewItem>;
  readonly audioItems: ReadonlyArray<IMediaPreviewItem>;
  readonly onCoverChange: (coverImageId: string | null, coverImage: IMediaPreviewItem | null) => void;
  readonly onImageItemsChange: (items: ReadonlyArray<IMediaPreviewItem>) => void;
  readonly onVideoItemsChange: (items: ReadonlyArray<IMediaPreviewItem>) => void;
  readonly onAudioItemsChange: (items: ReadonlyArray<IMediaPreviewItem>) => void;
}

function MediaPreviewCard({
  mediaItem,
  isHighlighted,
  removeLabel,
  isRemoving,
  onRemove,
}: {
  readonly mediaItem: IMediaPreviewItem;
  readonly isHighlighted?: boolean;
  readonly removeLabel: string;
  readonly isRemoving: boolean;
  readonly onRemove: () => void;
}) {
  const mediaUrl = resolveMediaContentUrl(mediaItem.id);
  const displayName = formatMediaDisplayName(mediaItem.originalName);

  return (
    <figure
      className={cn(
        'group relative overflow-hidden rounded-xl border border-border/60 bg-background/60',
        isHighlighted ? 'ring-2 ring-primary/40' : undefined,
      )}
    >
      {mediaItem.type === 'image' ? (
        <img
          src={mediaUrl}
          alt={displayName}
          className="aspect-[4/3] w-full object-cover"
        />
      ) : null}

      {mediaItem.type === 'video' ? (
        <VideoPlayer
          src={mediaUrl}
          mimeType={mediaItem.mimeType}
          compact
          variant="plain"
        />
      ) : null}

      {mediaItem.type === 'audio' ? (
        <div className="p-2">
          <AudioWavePlayer src={mediaUrl} title={displayName} compact variant="plain" />
        </div>
      ) : null}

      <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-muted-foreground">
        <span className="truncate">{displayName}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 shrink-0 px-2 text-destructive hover:text-destructive"
          disabled={isRemoving}
          onClick={onRemove}
        >
          {removeLabel}
        </Button>
      </figcaption>
    </figure>
  );
}

export function EventMediaFields({
  coverImage,
  imageItems,
  videoItems,
  audioItems,
  onCoverChange,
  onImageItemsChange,
  onVideoItemsChange,
  onAudioItemsChange,
}: IEventMediaFieldsProps) {
  const { t } = useTranslations();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const deleteMedia = useDeleteMedia();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [removingMediaId, setRemovingMediaId] = useState<string | null>(null);
  const [uploadingCount, setUploadingCount] = useState(0);

  const isUploading = uploadingCount > 0;

  const handleCoverUpload = async (fileList: FileList | null): Promise<void> => {
    const file = fileList?.[0];

    if (!file) {
      return;
    }

    setUploadError(null);
    setUploadingCount(1);

    try {
      const uploadedMedia = await mediaService.uploadMedia(file);

      if (uploadedMedia.type !== 'image') {
        setUploadError(t('dashboardEvents.coverMustBeImage'));
        return;
      }

      onCoverChange(uploadedMedia.id, {
        id: uploadedMedia.id,
        originalName: uploadedMedia.originalName,
        type: 'image',
      });
    } catch (error: unknown) {
      setUploadError(getApiErrorMessage(error));
    } finally {
      setUploadingCount(0);
      if (coverInputRef.current) {
        coverInputRef.current.value = '';
      }
    }
  };

  const handleMediaUpload = async (
    fileList: FileList | null,
    expectedType: MediaType,
    currentItems: ReadonlyArray<IMediaPreviewItem>,
    onItemsChange: (items: ReadonlyArray<IMediaPreviewItem>) => void,
    inputRef: RefObject<HTMLInputElement | null>,
  ): Promise<void> => {
    if (!fileList || fileList.length === 0) {
      return;
    }

    setUploadError(null);

    const validFiles: File[] = [];
    let hasInvalidType = false;

    for (const file of Array.from(fileList)) {
      const resolvedMimeType = resolveMimeTypeFromUpload(file.type, file.name);
      const resolvedType = resolveMediaTypeFromMime(resolvedMimeType);

      if (resolvedType !== expectedType) {
        hasInvalidType = true;
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      setUploadError(
        hasInvalidType
          ? t('dashboardEvents.unsupportedMediaType')
          : t('dashboardEvents.uploadFailed'),
      );

      if (inputRef.current) {
        inputRef.current.value = '';
      }

      return;
    }

    setUploadingCount(validFiles.length);

    try {
      const batchResult = await mediaService.uploadMediaBatch(validFiles);
      const uploadedItems: IMediaPreviewItem[] = [...currentItems];

      for (const media of batchResult.succeeded) {
        if (media.type !== expectedType) {
          hasInvalidType = true;
          continue;
        }

        uploadedItems.push({
          id: media.id,
          originalName: media.originalName,
          type: media.type,
          mimeType: media.mimeType,
        });
      }

      if (uploadedItems.length > currentItems.length) {
        onItemsChange(uploadedItems);
      }

      if (batchResult.failedCount > 0) {
        const firstFailure = batchResult.results.find((item) => item.error !== undefined);

        setUploadError(
          batchResult.succeeded.length > 0
            ? t('dashboardEvents.uploadPartialFailure')
            : getApiErrorMessage(firstFailure?.error),
        );
      } else if (hasInvalidType) {
        setUploadError(t('dashboardEvents.unsupportedMediaType'));
      }
    } catch (error: unknown) {
      setUploadError(getApiErrorMessage(error));
    } finally {
      setUploadingCount(0);

      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const removeItem = async (
    mediaId: string,
    currentItems: ReadonlyArray<IMediaPreviewItem>,
    onItemsChange: (items: ReadonlyArray<IMediaPreviewItem>) => void,
  ): Promise<void> => {
    setUploadError(null);
    setRemovingMediaId(mediaId);

    try {
      await deleteMedia.mutateAsync(mediaId);
      onItemsChange(currentItems.filter((item) => item.id !== mediaId));
    } catch (error: unknown) {
      setUploadError(getApiErrorMessage(error));
    } finally {
      setRemovingMediaId(null);
    }
  };

  const handleCoverRemove = async (): Promise<void> => {
    if (!coverImage) {
      return;
    }

    setUploadError(null);
    setRemovingMediaId(coverImage.id);

    try {
      await deleteMedia.mutateAsync(coverImage.id);
      onCoverChange(null, null);
    } catch (error: unknown) {
      setUploadError(getApiErrorMessage(error));
    } finally {
      setRemovingMediaId(null);
    }
  };

  const isMediaActionPending = isUploading || deleteMedia.isPending;

  const uploadButtonLabel = (idleLabel: string): string => {
    if (!isUploading) {
      return idleLabel;
    }

    if (uploadingCount > 1) {
      return `${t('dashboardEvents.uploadInProgress')} (${uploadingCount})`;
    }

    return t('dashboardEvents.uploadInProgress');
  };

  return (
    <div className="space-y-6 rounded-xl border border-dashed border-border/70 bg-muted/20 p-4">
      <div>
        <p className="text-sm font-medium text-foreground">{t('dashboardEvents.mediaTitle')}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {t('dashboardEvents.mediaUploadHint')}
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('dashboardEvents.coverImage')}</p>
          <div className="flex flex-wrap gap-2">
            <input
              ref={coverInputRef}
              type="file"
              accept={IMAGE_UPLOAD_ACCEPT}
              className="hidden"
              onChange={(event) => {
                void handleCoverUpload(event.target.files);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMediaActionPending}
              onClick={() => coverInputRef.current?.click()}
            >
              {uploadButtonLabel(t('dashboardEvents.uploadCover'))}
            </Button>
            {coverImage ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isMediaActionPending}
                onClick={() => {
                  void handleCoverRemove();
                }}
              >
                {removingMediaId === coverImage.id
                  ? t('dashboardEvents.removeInProgress')
                  : t('dashboardEvents.removeMedia')}
              </Button>
            ) : null}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{t('dashboardEvents.imageUploadHint')}</p>

        {coverImage ? (
          <ImageLightboxGallery
            images={[toGallerySlideFromMedia(coverImage)]}
            gridClassName="max-w-md"
            aspectClassName="aspect-[16/9]"
          />
        ) : null}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('dashboardEvents.galleryImages')}</p>
          <input
            ref={imageInputRef}
            type="file"
            accept={IMAGE_UPLOAD_ACCEPT}
            multiple
            className="hidden"
            onChange={(event) => {
              void handleMediaUpload(
                event.target.files,
                'image',
                imageItems,
                onImageItemsChange,
                imageInputRef,
              );
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isMediaActionPending}
            onClick={() => imageInputRef.current?.click()}
          >
            {uploadButtonLabel(t('dashboardEvents.uploadGallery'))}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t('dashboardEvents.imageUploadHint')}</p>

        {imageItems.length > 0 ? (
          <ImageLightboxGallery
            images={toGallerySlidesFromMedia(imageItems)}
            aspectClassName="aspect-[4/3]"
            renderImageAction={(image) => (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 shrink-0 px-2 text-destructive hover:text-destructive"
                disabled={isMediaActionPending}
                onClick={() => {
                  void removeItem(image.id, imageItems, onImageItemsChange);
                }}
              >
                {removingMediaId === image.id
                  ? t('dashboardEvents.removeInProgress')
                  : t('dashboardEvents.removeMedia')}
              </Button>
            )}
          />
        ) : null}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('dashboardEvents.galleryVideos')}</p>
          <input
            ref={videoInputRef}
            type="file"
            accept={VIDEO_UPLOAD_ACCEPT}
            multiple
            className="hidden"
            onChange={(event) => {
              void handleMediaUpload(
                event.target.files,
                'video',
                videoItems,
                onVideoItemsChange,
                videoInputRef,
              );
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isMediaActionPending}
            onClick={() => videoInputRef.current?.click()}
          >
            {uploadButtonLabel(t('dashboardEvents.uploadVideos'))}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t('dashboardEvents.videoUploadHint')}</p>

        {videoItems.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {videoItems.map((mediaItem) => (
              <MediaPreviewCard
                key={mediaItem.id}
                mediaItem={mediaItem}
                removeLabel={
                  removingMediaId === mediaItem.id
                    ? t('dashboardEvents.removeInProgress')
                    : t('dashboardEvents.removeMedia')
                }
                isRemoving={removingMediaId === mediaItem.id}
                onRemove={() => {
                  void removeItem(mediaItem.id, videoItems, onVideoItemsChange);
                }}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('dashboardEvents.galleryAudio')}</p>
          <input
            ref={audioInputRef}
            type="file"
            accept={AUDIO_UPLOAD_ACCEPT}
            multiple
            className="hidden"
            onChange={(event) => {
              void handleMediaUpload(
                event.target.files,
                'audio',
                audioItems,
                onAudioItemsChange,
                audioInputRef,
              );
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isMediaActionPending}
            onClick={() => audioInputRef.current?.click()}
          >
            {uploadButtonLabel(t('dashboardEvents.uploadAudio'))}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t('dashboardEvents.audioUploadHint')}</p>

        {audioItems.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {audioItems.map((mediaItem) => (
              <MediaPreviewCard
                key={mediaItem.id}
                mediaItem={mediaItem}
                removeLabel={
                  removingMediaId === mediaItem.id
                    ? t('dashboardEvents.removeInProgress')
                    : t('dashboardEvents.removeMedia')
                }
                isRemoving={removingMediaId === mediaItem.id}
                onRemove={() => {
                  void removeItem(mediaItem.id, audioItems, onAudioItemsChange);
                }}
              />
            ))}
          </div>
        ) : null}
      </div>

      {uploadError ? (
        <p className="text-sm text-destructive" role="alert">
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}
