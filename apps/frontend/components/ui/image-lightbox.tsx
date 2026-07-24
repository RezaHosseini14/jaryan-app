'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';

import type { IGallerySlide } from '@/lib/gallery';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

const SWIPE_THRESHOLD_PX = 72;
const EDGE_RESISTANCE = 0.35;

interface IImageLightboxProps {
  readonly images: ReadonlyArray<IGallerySlide>;
  readonly isOpen: boolean;
  readonly activeIndex: number;
  readonly canGoPrevious: boolean;
  readonly canGoNext: boolean;
  readonly onClose: () => void;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly onGoTo?: (index: number) => void;
}

interface IDragState {
  readonly isDragging: boolean;
  readonly pointerId: number | null;
  readonly startX: number;
}

export function ImageLightbox({
  images,
  isOpen,
  activeIndex,
  canGoPrevious,
  canGoNext,
  onClose,
  onPrevious,
  onNext,
  onGoTo,
}: IImageLightboxProps) {
  const { t } = useTranslations();
  const dragStateRef = useRef<IDragState>({
    isDragging: false,
    pointerId: null,
    startX: 0,
  });

  const [isMounted, setIsMounted] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const activeSlide = images[activeIndex];
  const hasMultipleSlides = images.length > 1;

  useEffect(() => {
    if (!isOpen) {
      setIsMounted(false);
      setDragOffset(0);
      setIsDragging(false);
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      setIsMounted(true);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, onNext, onPrevious]);

  const applyEdgeResistance = useCallback(
    (deltaX: number): number => {
      if (!canGoPrevious && deltaX > 0) {
        return deltaX * EDGE_RESISTANCE;
      }

      if (!canGoNext && deltaX < 0) {
        return deltaX * EDGE_RESISTANCE;
      }

      return deltaX;
    },
    [canGoNext, canGoPrevious],
  );

  const handlePointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (!hasMultipleSlides) {
      return;
    }

    dragStateRef.current = {
      isDragging: true,
      pointerId: event.pointerId,
      startX: event.clientX,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }, [hasMultipleSlides]);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const dragState = dragStateRef.current;

      if (!dragState.isDragging || dragState.pointerId !== event.pointerId) {
        return;
      }

      const deltaX = event.clientX - dragState.startX;
      setDragOffset(applyEdgeResistance(deltaX));
    },
    [applyEdgeResistance],
  );

  const finishDrag = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const dragState = dragStateRef.current;

      if (!dragState.isDragging || dragState.pointerId !== event.pointerId) {
        return;
      }

      const deltaX = event.clientX - dragState.startX;

      dragStateRef.current = {
        isDragging: false,
        pointerId: null,
        startX: 0,
      };
      setIsDragging(false);
      setDragOffset(0);

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) {
        return;
      }

      if (deltaX > 0) {
        onPrevious();
        return;
      }

      onNext();
    },
    [onNext, onPrevious],
  );

  if (!isOpen || !activeSlide || typeof document === 'undefined') {
    return null;
  }

  const trackTranslatePercent =
    images.length > 0 ? (-activeIndex * 100) / images.length : 0;

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 sm:p-6',
        isMounted ? 'opacity-100' : 'opacity-0',
      )}
      role="presentation"
      onClick={onClose}
    >
      <div
        className={cn(
          'absolute inset-0 bg-black/85 backdrop-blur-md transition-opacity duration-300',
          isMounted ? 'opacity-100' : 'opacity-0',
        )}
        aria-hidden
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('common.lightboxTitle')}
        className={cn(
          'relative flex h-full w-full max-w-6xl flex-col outline-none transition-all duration-300',
          isMounted ? 'scale-100 opacity-100' : 'scale-[0.98] opacity-0',
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="mb-4 flex items-center justify-between gap-4 px-1">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {activeSlide.caption ?? activeSlide.alt}
            </p>
            {hasMultipleSlides ? (
              <p className="mt-0.5 text-xs text-white/55">
                {activeIndex + 1} / {images.length}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label={t('common.lightboxClose')}
          >
            <CloseIcon />
          </button>
        </header>

        <div className="group/lightbox relative flex min-h-0 flex-1 items-center">
          {hasMultipleSlides ? (
            <>
              <NavButton
                direction="previous"
                label={t('common.galleryPrevious')}
                disabled={!canGoPrevious}
                onClick={onPrevious}
                className="start-2 sm:start-4"
              />
              <NavButton
                direction="next"
                label={t('common.galleryNext')}
                disabled={!canGoNext}
                onClick={onNext}
                className="end-2 sm:end-4"
              />
            </>
          ) : null}

          <div
            dir="ltr"
            className={cn(
              'w-full overflow-hidden rounded-2xl',
              isDragging ? 'cursor-grabbing' : hasMultipleSlides ? 'cursor-grab' : 'cursor-default',
            )}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <div
              className="flex touch-pan-y"
              style={{
                width: `${images.length * 100}%`,
                transform: `translate3d(calc(${trackTranslatePercent}% + ${dragOffset}px), 0, 0)`,
                transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {images.map((image, index) => {
                const isActive = index === activeIndex;
                const slideWidthPercent = 100 / images.length;

                return (
                  <div
                    key={image.id}
                    className="flex shrink-0 items-center justify-center px-2 sm:px-6"
                    style={{ width: `${slideWidthPercent}%` }}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      draggable={false}
                      className={cn(
                        'max-h-[72vh] w-auto max-w-full select-none rounded-xl object-contain shadow-[0_24px_80px_rgba(0,0,0,0.45)] transition-all duration-300',
                        isActive && !isDragging ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-80',
                      )}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {hasMultipleSlides && onGoTo ? (
          <div className="mt-5 flex items-center justify-center gap-2">
            {images.map((image, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => onGoTo(index)}
                  aria-label={image.alt}
                  aria-current={isActive}
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    isActive ? 'w-7 bg-white' : 'w-2 bg-white/35 hover:bg-white/55',
                  )}
                />
              );
            })}
          </div>
        ) : null}

        {hasMultipleSlides ? (
          <p className="mt-3 text-center text-xs text-white/45">{t('common.lightboxDragHint')}</p>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

function NavButton({
  direction,
  label,
  disabled,
  onClick,
  className,
}: {
  readonly direction: 'previous' | 'next';
  readonly label: string;
  readonly disabled: boolean;
  readonly onClick: () => void;
  readonly className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:bg-black/65 disabled:cursor-not-allowed disabled:opacity-30 sm:inline-flex',
        'opacity-0 group-hover/lightbox:opacity-100 focus-visible:opacity-100',
        className,
      )}
    >
      <ChevronIcon direction={direction} />
    </button>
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

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        fill="currentColor"
        d="M6.225 4.811a1 1 0 0 0-1.414 1.414L10.586 12l-5.775 5.775a1 1 0 1 0 1.414 1.414L12 13.414l5.775 5.775a1 1 0 0 0 1.414-1.414L13.414 12l5.775-5.775a1 1 0 0 0-1.414-1.414L12 10.586z"
      />
    </svg>
  );
}
