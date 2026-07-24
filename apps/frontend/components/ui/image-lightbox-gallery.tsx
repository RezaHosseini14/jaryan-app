'use client';

import type { ReactNode } from 'react';

import { ImageLightbox } from '@/components/ui/image-lightbox';
import { useImageLightbox } from '@/hooks/use-image-lightbox';
import type { IGallerySlide } from '@/lib/gallery';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

export type { IGallerySlide } from '@/lib/gallery';

export type GalleryLayout = 'grid' | 'row';

interface IImageLightboxGalleryProps {
  readonly images: ReadonlyArray<IGallerySlide>;
  readonly className?: string;
  readonly gridClassName?: string;
  readonly imageClassName?: string;
  readonly aspectClassName?: string;
  readonly layout?: GalleryLayout;
  readonly loop?: boolean;
  readonly showCaptions?: boolean;
  readonly onImageClick?: (index: number) => void;
  readonly renderLightbox?: boolean;
  readonly renderImageAction?: (image: IGallerySlide, index: number) => ReactNode;
}

const ROW_LAYOUT_CLASS =
  'flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:thin]';
const ROW_IMAGE_CLASS = 'w-44 shrink-0 snap-center sm:w-52 md:w-56';

export function ImageLightboxGallery({
  images,
  className,
  gridClassName,
  imageClassName,
  aspectClassName = 'aspect-[4/3]',
  layout = 'grid',
  loop = true,
  showCaptions = true,
  onImageClick,
  renderLightbox = true,
  renderImageAction,
}: IImageLightboxGalleryProps) {
  const { t } = useTranslations();
  const lightbox = useImageLightbox({ totalSlides: images.length, loop });

  const resolvedGridClassName =
    gridClassName ??
    (layout === 'row' ? ROW_LAYOUT_CLASS : 'grid gap-3 sm:grid-cols-2 lg:grid-cols-6');
  const resolvedImageClassName = imageClassName ?? (layout === 'row' ? ROW_IMAGE_CLASS : undefined);

  if (images.length === 0) {
    return null;
  }

  const handleImageClick = (index: number): void => {
    if (onImageClick) {
      onImageClick(index);
      return;
    }

    lightbox.open(index);
  };

  return (
    <>
      <div className={cn(resolvedGridClassName, className)}>
        {images.map((image, index) => (
          <figure
            key={image.id}
            className={cn(
              'group overflow-hidden rounded-xl border border-border/60 bg-background/40 shadow-sm transition-shadow hover:shadow-md',
              layout === 'row' ? 'shrink-0' : undefined,
            )}
          >
            <button
              type="button"
              className="relative block w-full cursor-zoom-in overflow-hidden text-start"
              onClick={() => handleImageClick(index)}
              aria-label={`${t('common.lightboxOpen')}: ${image.alt}`}
            >
              <img
                src={image.src}
                alt={image.alt}
                className={cn(
                  'w-full object-cover transition-transform duration-500 group-hover:scale-105',
                  aspectClassName,
                  resolvedImageClassName,
                )}
                draggable={false}
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="pointer-events-none absolute bottom-3 end-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                <ZoomIcon />
              </span>
            </button>

            {showCaptions && (image.caption || renderImageAction) ? (
              <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-muted-foreground">
                <span className="truncate">{image.caption}</span>
                {renderImageAction?.(image, index)}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {renderLightbox && !onImageClick ? (
        <ImageLightbox
          images={images}
          isOpen={lightbox.isOpen}
          activeIndex={lightbox.activeIndex}
          canGoPrevious={lightbox.canGoPrevious}
          canGoNext={lightbox.canGoNext}
          onClose={lightbox.close}
          onPrevious={lightbox.goPrevious}
          onNext={lightbox.goNext}
          onGoTo={lightbox.goTo}
        />
      ) : null}
    </>
  );
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="currentColor"
        d="M10.5 3a7.5 7.5 0 1 0 4.746 13.342l4.256 4.256a1 1 0 0 0 1.414-1.414l-4.256-4.256A7.5 7.5 0 0 0 10.5 3m0 2a5.5 5.5 0 1 1 0 11a5.5 5.5 0 0 1 0-11m.75 2.25a1 1 0 0 0-1 1V10H9.25a1 1 0 1 0 0 2H10v.75a1 1 0 1 0 2 0V12h.75a1 1 0 1 0 0-2H12V8.25a1 1 0 0 0-1-1"
      />
    </svg>
  );
}
