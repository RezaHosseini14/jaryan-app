'use client';

import { useCallback, useEffect, useState } from 'react';

interface IParallaxPoint {
  readonly x: number;
  readonly y: number;
}

export interface IParallaxLayerConfig {
  readonly scroll: number;
  readonly mouseX: number;
  readonly mouseY: number;
  readonly rotate?: number;
  readonly scale?: number;
}

export function useParallaxScene(): {
  scrollY: number;
  mouse: IParallaxPoint;
  getTransform: (config: IParallaxLayerConfig) => string;
  getHeroTilt: () => string;
  isReducedMotion: boolean;
} {
  const [scrollY, setScrollY] = useState(0);
  const [mouse, setMouse] = useState<IParallaxPoint>({ x: 0, y: 0 });
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(motionQuery.matches);

    if (motionQuery.matches) {
      return;
    }

    let frame = 0;

    const onScroll = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrollY(window.scrollY);
      });
    };

    const onMouseMove = (event: MouseEvent): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setMouse({
          x: (event.clientX / window.innerWidth - 0.5) * 2,
          y: (event.clientY / window.innerHeight - 0.5) * 2,
        });
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const onMotionChange = (): void => {
      setIsReducedMotion(motionQuery.matches);

      if (motionQuery.matches) {
        setMouse({ x: 0, y: 0 });
      }
    };

    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  const getTransform = useCallback(
    (config: IParallaxLayerConfig): string => {
      if (isReducedMotion) {
        return 'none';
      }

      const { scroll, mouseX, mouseY, rotate = 0, scale = 1 } = config;
      const translateX = mouse.x * mouseX;
      const translateY = scrollY * scroll + mouse.y * mouseY;
      const rotation = rotate + mouse.x * 3;

      return `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotation}deg) scale(${scale})`;
    },
    [isReducedMotion, mouse.x, mouse.y, scrollY],
  );

  const getHeroTilt = useCallback((): string => {
    if (isReducedMotion) {
      return 'none';
    }

    const rotateX = mouse.y * -4;
    const rotateY = mouse.x * 5;

    return `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  }, [isReducedMotion, mouse.x, mouse.y]);

  return { scrollY, mouse, getTransform, getHeroTilt, isReducedMotion };
}
