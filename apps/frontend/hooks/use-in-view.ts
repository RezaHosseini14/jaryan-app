'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

interface IUseInViewOptions {
  readonly threshold?: number;
  readonly rootMargin?: string;
}

export function useInView<T extends HTMLElement = HTMLElement>(
  options: IUseInViewOptions = {},
): { ref: RefObject<T | null>; isInView: boolean } {
  const { threshold = 0.12, rootMargin = '0px 0px -8% 0px' } = options;
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return { ref, isInView };
}
