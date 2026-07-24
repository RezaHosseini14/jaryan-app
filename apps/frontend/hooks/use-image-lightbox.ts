'use client';

import { useCallback, useState } from 'react';

import { useGallerySlider } from '@/hooks/use-gallery-slider';

interface IUseImageLightboxOptions {
  readonly totalSlides: number;
  readonly loop?: boolean;
}

interface IUseImageLightboxResult {
  readonly isOpen: boolean;
  readonly activeIndex: number;
  readonly canGoPrevious: boolean;
  readonly canGoNext: boolean;
  readonly open: (index: number) => void;
  readonly close: () => void;
  readonly goTo: (index: number) => void;
  readonly goNext: () => void;
  readonly goPrevious: () => void;
}

export function useImageLightbox({
  totalSlides,
  loop = true,
}: IUseImageLightboxOptions): IUseImageLightboxResult {
  const [isOpen, setIsOpen] = useState(false);

  const { activeIndex, canGoPrevious, canGoNext, goTo, goNext, goPrevious } = useGallerySlider({
    totalSlides,
    loop,
  });

  const open = useCallback(
    (index: number) => {
      if (totalSlides === 0) {
        return;
      }

      goTo(index);
      setIsOpen(true);
    },
    [goTo, totalSlides],
  );

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  return {
    isOpen,
    activeIndex,
    canGoPrevious,
    canGoNext,
    open,
    close,
    goTo,
    goNext,
    goPrevious,
  };
}
