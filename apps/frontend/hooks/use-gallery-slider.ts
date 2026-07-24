'use client';

import { useCallback, useEffect, useState } from 'react';

interface IUseGallerySliderOptions {
  readonly totalSlides: number;
  readonly initialIndex?: number;
  readonly loop?: boolean;
  readonly onIndexChange?: (index: number) => void;
}

interface IUseGallerySliderResult {
  readonly activeIndex: number;
  readonly canGoPrevious: boolean;
  readonly canGoNext: boolean;
  readonly goTo: (index: number) => void;
  readonly goNext: () => void;
  readonly goPrevious: () => void;
}

export function useGallerySlider({
  totalSlides,
  initialIndex = 0,
  loop = false,
  onIndexChange,
}: IUseGallerySliderOptions): IUseGallerySliderResult {
  const [activeIndex, setActiveIndex] = useState(() =>
    clampIndex(initialIndex, totalSlides),
  );

  useEffect(() => {
    setActiveIndex((currentIndex) => clampIndex(currentIndex, totalSlides));
  }, [totalSlides]);

  const goTo = useCallback(
    (index: number) => {
      if (totalSlides === 0) {
        return;
      }

      const nextIndex = clampIndex(index, totalSlides);
      setActiveIndex(nextIndex);
      onIndexChange?.(nextIndex);
    },
    [onIndexChange, totalSlides],
  );

  const goNext = useCallback(() => {
    if (totalSlides === 0) {
      return;
    }

    if (activeIndex < totalSlides - 1) {
      goTo(activeIndex + 1);
      return;
    }

    if (loop) {
      goTo(0);
    }
  }, [activeIndex, goTo, loop, totalSlides]);

  const goPrevious = useCallback(() => {
    if (totalSlides === 0) {
      return;
    }

    if (activeIndex > 0) {
      goTo(activeIndex - 1);
      return;
    }

    if (loop) {
      goTo(totalSlides - 1);
    }
  }, [activeIndex, goTo, loop, totalSlides]);

  const canGoPrevious = loop || activeIndex > 0;
  const canGoNext = loop || activeIndex < totalSlides - 1;

  return {
    activeIndex,
    canGoPrevious,
    canGoNext,
    goTo,
    goNext,
    goPrevious,
  };
}

function clampIndex(index: number, totalSlides: number): number {
  if (totalSlides <= 0) {
    return 0;
  }

  return Math.min(Math.max(index, 0), totalSlides - 1);
}
