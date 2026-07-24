'use client';

import { useCallback, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { useGallerySlider } from '@/hooks/use-gallery-slider';
import type { IGallerySlide } from '@/lib/gallery';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

export type { IGallerySlide } from '@/lib/gallery';

interface IImageGallerySliderProps {
  readonly images: ReadonlyArray<IGallerySlide>;
  readonly initialIndex?: number;
  readonly className?: string;
  readonly aspectClassName?: string;
  readonly showThumbnails?: boolean;
  readonly showCounter?: boolean;
  readonly loop?: boolean;
  readonly onSlideChange?: (index: number) => void;
  readonly onRemoveSlide?: (slideId: string, index: number) => void;
  readonly removeLabel?: string;
}

const SWIPE_THRESHOLD_PX = 48;

export function ImageGallerySlider({
  images,
  initialIndex = 0,
  className,
  aspectClassName = 'aspect-[16/9]',
  showThumbnails = true,
  showCounter = true,
  loop = false,
  onSlideChange,
  onRemoveSlide,
  removeLabel,
}: IImageGallerySliderProps) {
  const { t } = useTranslations();
  const touchStartXRef = useRef<number | null>(null);
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);
  const sliderRegionRef = useRef<HTMLDivElement>(null);

  const { activeIndex, canGoPrevious, canGoNext, goTo, goNext, goPrevious } = useGallerySlider({
    totalSlides: images.length,
    initialIndex,
    loop,
    onIndexChange: onSlideChange,
  });

  const activeSlide = images[activeIndex];

  const handleTouchStart = useCallback((clientX: number) => {
    touchStartXRef.current = clientX;
  }, []);

  const handleTouchEnd = useCallback(
    (clientX: number) => {
      const touchStartX = touchStartXRef.current;

      if (touchStartX === null) {
        return;
      }

      touchStartXRef.current = null;
      const deltaX = clientX - touchStartX;

      if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) {
        return;
      }

      if (deltaX < 0) {
        goNext();
        return;
      }

      goPrevious();
    },
    [goNext, goPrevious],
  );

  useEffect(() => {
    const sliderRegion = sliderRegionRef.current;

    if (!sliderRegion) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrevious();
      }
    };

    sliderRegion.addEventListener('keydown', handleKeyDown);

    return () => {
      sliderRegion.removeEventListener('keydown', handleKeyDown);
    };
  }, [goNext, goPrevious]);

  useEffect(() => {
    const thumbnailContainer = thumbnailContainerRef.current;

    if (!thumbnailContainer || !showThumbnails) {
      return;
    }

    const activeThumbnail = thumbnailContainer.querySelector<HTMLElement>(
      `[data-gallery-thumb-index="${activeIndex}"]`,
    );

    activeThumbnail?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [activeIndex, showThumbnails]);

  if (images.length === 0 || !activeSlide) {
    return null;
  }

  const hasMultipleSlides = images.length > 1;

  return (
    <div
      ref={sliderRegionRef}
      className={cn('space-y-3 outline-none', className)}
      role="region"
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={t('common.galleryAlbum')}
    >
      <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-background/40">
        <div
          className={cn('relative w-full bg-muted/20', aspectClassName)}
          onTouchStart={(event) => {
            handleTouchStart(event.changedTouches[0]?.clientX ?? 0);
          }}
          onTouchEnd={(event) => {
            handleTouchEnd(event.changedTouches[0]?.clientX ?? 0);
          }}
        >
          <img
            key={activeSlide.id}
            src={activeSlide.src}
            alt={activeSlide.alt}
            className="h-full w-full object-cover"
            draggable={false}
          />

          {hasMultipleSlides ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="absolute inset-y-0 start-3 my-auto h-10 w-10 rounded-full border-border/70 bg-background/85 shadow-sm backdrop-blur-sm"
                onClick={goPrevious}
                disabled={!canGoPrevious}
                aria-label={t('common.galleryPrevious')}
              >
                <ChevronIcon direction="previous" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                className="absolute inset-y-0 end-3 my-auto h-10 w-10 rounded-full border-border/70 bg-background/85 shadow-sm backdrop-blur-sm"
                onClick={goNext}
                disabled={!canGoNext}
                aria-label={t('common.galleryNext')}
              >
                <ChevronIcon direction="next" />
              </Button>
            </>
          ) : null}

          {showCounter && hasMultipleSlides ? (
            <div className="absolute bottom-3 end-3 rounded-full bg-background/85 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
              {activeIndex + 1} / {images.length}
            </div>
          ) : null}
        </div>

        {activeSlide.caption || onRemoveSlide ? (
          <figcaption className="flex items-center justify-between gap-2 px-4 py-2 text-xs text-muted-foreground">
            <span className="truncate">{activeSlide.caption}</span>
            {onRemoveSlide ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 shrink-0 px-2 text-destructive hover:text-destructive"
                onClick={() => onRemoveSlide(activeSlide.id, activeIndex)}
              >
                {removeLabel}
              </Button>
            ) : null}
          </figcaption>
        ) : null}
      </div>

      {showThumbnails && hasMultipleSlides ? (
        <div
          ref={thumbnailContainerRef}
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label={t('common.galleryThumbnails')}
        >
          {images.map((image, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={image.id}
                type="button"
                data-gallery-thumb-index={index}
                role="tab"
                aria-selected={isActive}
                aria-label={image.alt}
                onClick={() => goTo(index)}
                className={cn(
                  'relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition-all',
                  isActive
                    ? 'border-primary ring-2 ring-primary/30'
                    : 'border-border/60 opacity-75 hover:opacity-100',
                )}
              >
                <img
                  src={image.src}
                  alt=""
                  aria-hidden
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function ChevronIcon({ direction }: { readonly direction: 'previous' | 'next' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn(
        'h-5 w-5',
        direction === 'previous' ? 'rtl:rotate-180' : 'rotate-180 rtl:rotate-0',
      )}
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M14.707 17.293a1 1 0 0 1-1.414 1.414l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 1 1 1.414 1.414L9.414 12l5.293 5.293z"
      />
    </svg>
  );
}
