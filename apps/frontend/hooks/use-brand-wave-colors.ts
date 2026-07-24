'use client';

import { useEffect, useState } from 'react';

import { getBrandWaveColors, type IBrandWaveColors } from '@/lib/css-colors';

export function useBrandWaveColors(): IBrandWaveColors {
  const [colors, setColors] = useState<IBrandWaveColors>(getBrandWaveColors);

  useEffect(() => {
    setColors(getBrandWaveColors());

    const observer = new MutationObserver(() => {
      setColors(getBrandWaveColors());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  return colors;
}
