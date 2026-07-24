'use client';

import type { CSSProperties } from 'react';

import '@videojs/react/video/skin.css';
import { createPlayer } from '@videojs/react';
import { Video, VideoSkin, videoFeatures } from '@videojs/react/video';

import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

const JaryanVideoJsPlayer = createPlayer({ features: videoFeatures });

const JARYAN_VIDEO_SKIN_VARS = {
  '--media-border-radius': 'var(--radius-lg)',
  '--media-video-border-radius': 'var(--radius-lg)',
  '--media-color-primary': 'var(--color-primary-foreground)',
} as CSSProperties;

interface IVideoPlayerProps {
  readonly src: string;
  readonly mimeType?: string;
  readonly title?: string;
  readonly className?: string;
  readonly compact?: boolean;
  readonly variant?: 'boxed' | 'plain';
}

export function VideoPlayer({
  src,
  mimeType,
  title,
  className,
  compact = false,
  variant = 'boxed',
}: IVideoPlayerProps) {
  const { t } = useTranslations();
  const isPlain = variant === 'plain';
  const videoLabel = title ?? t('common.videoPlay');

  return (
    <article
      className={cn(
        isPlain
          ? 'relative w-full'
          : [
              'group relative w-full overflow-hidden rounded-xl border border-border/60',
              'bg-gradient-to-br from-primary-soft/50 via-card/85 to-background/70',
              'shadow-sm ring-1 ring-primary/5 transition-all duration-200',
              'hover:border-primary/25 hover:shadow-md hover:ring-accent/20',
              'dark:from-primary-soft/25 dark:via-card/70 dark:to-background/50',
            ],
        className,
      )}
    >
      {!isPlain ? (
        <>
          <div
            className="pointer-events-none absolute -end-10 -top-10 h-28 w-28 rounded-full bg-accent/12 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-8 -start-8 h-24 w-24 rounded-full bg-primary/10 blur-3xl"
            aria-hidden="true"
          />
        </>
      ) : null}

      <div className={cn('relative w-full', isPlain ? undefined : compact ? 'p-2' : 'p-3')}>
        <div
          dir="ltr"
          className={cn(
            'relative aspect-video w-full overflow-hidden rounded-lg',
            compact ? 'min-h-[10rem]' : 'min-h-[12rem]',
          )}
        >
          <JaryanVideoJsPlayer.Provider>
            <VideoSkin className="jaryan-video-skin h-full w-full" style={JARYAN_VIDEO_SKIN_VARS}>
              {mimeType ? (
                <Video playsInline preload="metadata" aria-label={videoLabel}>
                  <source src={src} type={mimeType} />
                </Video>
              ) : (
                <Video src={src} playsInline preload="metadata" aria-label={videoLabel} />
              )}
            </VideoSkin>
          </JaryanVideoJsPlayer.Provider>
        </div>
      </div>
    </article>
  );
}
