'use client';

import { useRef, useState } from 'react';


import { useUploadMedia } from '@/features/media/hooks/use-upload-media';

import { Button } from '@/components/ui/button';
import { resolveMediaContentUrl } from '@/lib/media-url';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

interface IMediaPreviewItem {
  readonly id: string;
  readonly originalName: string;
}

interface IEventMediaFieldsProps {
  readonly coverImageId: string | null;
  readonly coverImage: IMediaPreviewItem | null;
  readonly galleryMediaIds: ReadonlyArray<string>;
  readonly galleryItems: ReadonlyArray<IMediaPreviewItem>;
  readonly onCoverChange: (coverImageId: string | null, coverImage: IMediaPreviewItem | null) => void;
  readonly onGalleryChange: (
    galleryMediaIds: ReadonlyArray<string>,
    galleryItems: ReadonlyArray<IMediaPreviewItem>,
  ) => void;
}

export function EventMediaFields({
  coverImageId,
  coverImage,
  galleryMediaIds,
  galleryItems,
  onCoverChange,
  onGalleryChange,
}: IEventMediaFieldsProps) {
  const { t } = useTranslations();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const uploadMedia = useUploadMedia();
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleCoverUpload = async (fileList: FileList | null): Promise<void> => {
    const file = fileList?.[0];

    if (!file) {
      return;
    }

    setUploadError(null);

    try {
      const uploadedMedia = await uploadMedia.mutateAsync(file);
      onCoverChange(uploadedMedia.id, {
        id: uploadedMedia.id,
        originalName: uploadedMedia.originalName,
      });
    } catch {
      setUploadError(t('dashboardEvents.uploadFailed'));
    } finally {
      if (coverInputRef.current) {
        coverInputRef.current.value = '';
      }
    }
  };

  const handleGalleryUpload = async (fileList: FileList | null): Promise<void> => {
    if (!fileList || fileList.length === 0) {
      return;
    }

    setUploadError(null);

    const uploadedItems: IMediaPreviewItem[] = [];
    const uploadedIds: string[] = [];

    for (const file of Array.from(fileList)) {
      try {
        const uploadedMedia = await uploadMedia.mutateAsync(file);
        uploadedIds.push(uploadedMedia.id);
        uploadedItems.push({
          id: uploadedMedia.id,
          originalName: uploadedMedia.originalName,
        });
      } catch {
        setUploadError(t('dashboardEvents.uploadFailed'));
        break;
      }
    }

    if (uploadedIds.length > 0) {
      onGalleryChange([...galleryMediaIds, ...uploadedIds], [...galleryItems, ...uploadedItems]);
    }

    if (galleryInputRef.current) {
      galleryInputRef.current.value = '';
    }
  };

  const removeCover = (): void => {
    onCoverChange(null, null);
  };

  const removeGalleryItem = (mediaId: string): void => {
    onGalleryChange(
      galleryMediaIds.filter((id) => id !== mediaId),
      galleryItems.filter((item) => item.id !== mediaId),
    );
  };

  return (
    <div className="space-y-4 rounded-xl border border-dashed border-border/70 bg-muted/20 p-4">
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
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(event) => {
                void handleCoverUpload(event.target.files);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploadMedia.isPending}
              onClick={() => coverInputRef.current?.click()}
            >
              {uploadMedia.isPending ? t('dashboardEvents.uploadInProgress') : t('dashboardEvents.uploadCover')}
            </Button>
            {coverImage ? (
              <Button type="button" variant="ghost" size="sm" onClick={removeCover}>
                {t('dashboardEvents.removeMedia')}
              </Button>
            ) : null}
          </div>
        </div>

        {coverImage ? (
          <figure className="overflow-hidden rounded-xl border border-border/60 bg-background/60">
            <img
              src={resolveMediaContentUrl(coverImage.id)}
              alt={coverImage.originalName}
              className="aspect-[16/9] w-full max-w-md object-cover"
            />
            <figcaption className="truncate px-3 py-2 text-xs text-muted-foreground">
              {coverImage.originalName}
            </figcaption>
          </figure>
        ) : null}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('dashboardEvents.galleryImages')}</p>
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(event) => {
              void handleGalleryUpload(event.target.files);
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploadMedia.isPending}
            onClick={() => galleryInputRef.current?.click()}
          >
            {uploadMedia.isPending ? t('dashboardEvents.uploadInProgress') : t('dashboardEvents.uploadGallery')}
          </Button>
        </div>

        {galleryItems.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.map((mediaItem) => (
              <figure
                key={mediaItem.id}
                className={cn(
                  'group relative overflow-hidden rounded-xl border border-border/60 bg-background/60',
                  mediaItem.id === coverImageId ? 'ring-2 ring-primary/40' : undefined,
                )}
              >
                <img
                  src={resolveMediaContentUrl(mediaItem.id)}
                  alt={mediaItem.originalName}
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-muted-foreground">
                  <span className="truncate">{mediaItem.originalName}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 shrink-0 px-2 text-destructive hover:text-destructive"
                    onClick={() => removeGalleryItem(mediaItem.id)}
                  >
                    {t('dashboardEvents.removeMedia')}
                  </Button>
                </figcaption>
              </figure>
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
