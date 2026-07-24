'use client';

import { useEffect, useState } from 'react';

export function useScrollParallax(factor: number): number {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (motionQuery.matches) {
      return;
    }

    let frame = 0;

    const update = (): void => {
      setOffset(window.scrollY * factor);
    };

    const onScroll = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    const onMotionChange = (): void => {
      if (motionQuery.matches) {
        setOffset(0);
      } else {
        update();
      }
    };

    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [factor]);

  return offset;
}
