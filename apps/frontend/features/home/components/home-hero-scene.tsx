'use client';

import Link from 'next/link';

import { Icon } from '@/components/ui/icon';
import type { IParallaxLayerConfig } from '@/hooks/use-parallax-scene';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';

const FLOATING_DOTS = [
  { top: '12%', insetInlineStart: '18%', insetInlineEnd: undefined, size: 6, delay: 0 },
  { top: '28%', insetInlineStart: undefined, insetInlineEnd: '22%', size: 4, delay: 1.2 },
  { top: '62%', insetInlineStart: '8%', insetInlineEnd: undefined, size: 5, delay: 0.6 },
  { top: '74%', insetInlineStart: undefined, insetInlineEnd: '14%', size: 7, delay: 2.1 },
  { top: '44%', insetInlineStart: '42%', insetInlineEnd: undefined, size: 3, delay: 1.8 },
  { top: '18%', insetInlineStart: undefined, insetInlineEnd: '38%', size: 4, delay: 0.9 },
] as const;

interface IHomeHeroSceneProps {
  readonly getTransform: (config: IParallaxLayerConfig) => string;
  readonly getHeroTilt: () => string;
}

export function HomeHeroScene({ getTransform, getHeroTilt }: IHomeHeroSceneProps) {
  const { t, locale } = useTranslations();

  return (
    <section className="home-hero relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden">
      <div className="home-hero__backdrop" aria-hidden="true">
        <div className="home-aurora" />
        <div className="home-grain" />

        <span
          className="home-parallax-orb home-parallax-orb--primary"
          style={{ transform: getTransform({ scroll: 0.42, mouseX: -48, mouseY: -36, scale: 1.05 }) }}
        />
        <span
          className="home-parallax-orb home-parallax-orb--accent"
          style={{ transform: getTransform({ scroll: 0.58, mouseX: 56, mouseY: -28, scale: 1.08 }) }}
        />
        <span
          className="home-parallax-orb home-parallax-orb--violet"
          style={{ transform: getTransform({ scroll: 0.34, mouseX: 24, mouseY: 44, scale: 0.95 }) }}
        />
        <span
          className="home-parallax-orb home-parallax-orb--soft"
          style={{ transform: getTransform({ scroll: 0.72, mouseX: -20, mouseY: 52 }) }}
        />

        <span
          className="home-parallax-ring home-parallax-ring--lg"
          style={{ transform: getTransform({ scroll: 0.22, mouseX: -32, mouseY: -18, rotate: -8 }) }}
        />
        <span
          className="home-parallax-ring home-parallax-ring--sm"
          style={{ transform: getTransform({ scroll: 0.38, mouseX: 40, mouseY: 24, rotate: 14 }) }}
        />

        <span
          className="home-parallax-shard home-parallax-shard--a"
          style={{ transform: getTransform({ scroll: 0.48, mouseX: -64, mouseY: 32, rotate: 22 }) }}
        />
        <span
          className="home-parallax-shard home-parallax-shard--b"
          style={{ transform: getTransform({ scroll: 0.3, mouseX: 72, mouseY: -40, rotate: -16 }) }}
        />

        <span
          className="home-hero__grid"
          style={{ transform: getTransform({ scroll: 0.12, mouseX: 12, mouseY: 8 }) }}
        />

        <span
          className="home-hero__beam home-hero__beam--a"
          style={{ transform: getTransform({ scroll: 0.18, mouseX: -28, mouseY: 0, rotate: -12 }) }}
        />
        <span
          className="home-hero__beam home-hero__beam--b"
          style={{ transform: getTransform({ scroll: 0.26, mouseX: 36, mouseY: 0, rotate: 18 }) }}
        />

        {FLOATING_DOTS.map((dot, index) => (
          <span
            key={index}
            className="home-parallax-dot"
            style={{
              top: dot.top,
              insetInlineStart: dot.insetInlineStart,
              insetInlineEnd: dot.insetInlineEnd,
              width: dot.size,
              height: dot.size,
              animationDelay: `${dot.delay}s`,
              transform: getTransform({
                scroll: 0.15 + index * 0.06,
                mouseX: 12 + index * 8,
                mouseY: 10 + index * 6,
              }),
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div
          className="home-hero-glass mx-auto max-w-4xl p-8 text-center sm:p-10 lg:p-12"
          style={{ transform: getHeroTilt() }}
        >
          <span className="home-hero__badge">
            <span className="home-hero__badge-dot" aria-hidden="true" />
            <Icon name="calendar-bold" className="text-sm" />
            {t('home.heroBadge')}
          </span>

          <h1 className="home-hero__title mt-7 text-[clamp(2.5rem,6vw,4.75rem)] font-bold leading-[1.05] tracking-tight">
            {t('home.title')}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {t('home.subtitle')}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link href={withLocale(locale, '/events')} className="home-cta-primary">
              {t('home.browseEvents')}
              <Icon name="alt-arrow-down-bold" className="text-xs rotate-90 rtl:-rotate-90" />
            </Link>
            <Link href={withLocale(locale, '/articles')} className="home-cta-secondary">
              {t('home.readArticles')}
            </Link>
          </div>
        </div>

        <div className="home-scroll-hint mt-14 flex flex-col items-center gap-2 text-muted-foreground">
          <span className="text-xs font-medium uppercase tracking-[0.28em]">{t('home.scrollExplore')}</span>
          <span className="home-scroll-hint__line" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
