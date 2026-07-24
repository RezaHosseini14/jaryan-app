'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import Hover from 'wavesurfer.js/dist/plugins/hover.esm.js';

import { Shimmer } from '@/components/ui/shimmer';
import { useBrandWaveColors } from '@/hooks/use-brand-wave-colors';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

interface IAudioWavePlayerProps {
  readonly src: string;
  readonly title?: string;
  readonly className?: string;
  readonly compact?: boolean;
  readonly variant?: 'boxed' | 'plain';
}

let activeWaveSurfer: WaveSurfer | null = null;

function formatAudioTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return '0:00';
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function PlayIcon({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.5.87l11.04-6.86a1 1 0 0 0 0-1.74L9.5 4.27A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

function PauseIcon({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M7 5a2 2 0 0 1 2 2v10a2 2 0 1 1-4 0V7a2 2 0 0 1 2-2Zm10 0a2 2 0 0 1 2 2v10a2 2 0 1 1-4 0V7a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

export function AudioWavePlayer({
  src,
  title,
  className,
  compact = false,
  variant = 'boxed',
}: IAudioWavePlayerProps) {
  const { t } = useTranslations();
  const brandColors = useBrandWaveColors();
  const waveformId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlayback = useCallback((): void => {
    const wavesurfer = wavesurferRef.current;

    if (!wavesurfer || !isReady) {
      return;
    }

    void wavesurfer.playPause();
  }, [isReady]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    setIsReady(false);
    setHasError(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    const wavesurfer = WaveSurfer.create({
      container,
      url: src,
      height: compact ? 48 : 64,
      barWidth: 2,
      barGap: 2,
      barRadius: 3,
      barHeight: 0.92,
      normalize: true,
      cursorWidth: 2,
      dragToSeek: true,
      waveColor: brandColors.waveColor,
      progressColor: brandColors.progressColor,
      cursorColor: brandColors.cursorColor,
      plugins: [
        Hover.create({
          lineColor: brandColors.hoverLineColor,
          lineWidth: 2,
          labelBackground: brandColors.hoverLabelBackground,
          labelColor: brandColors.hoverLabelColor,
          labelSize: '11px',
          formatTimeCallback: formatAudioTime,
        }),
      ],
    });

    wavesurferRef.current = wavesurfer;

    const handleReady = (): void => {
      setIsReady(true);
      setDuration(wavesurfer.getDuration());
    };

    const handlePlay = (): void => {
      if (activeWaveSurfer && activeWaveSurfer !== wavesurfer) {
        activeWaveSurfer.pause();
      }

      activeWaveSurfer = wavesurfer;
      setIsPlaying(true);
    };

    const handlePause = (): void => {
      if (activeWaveSurfer === wavesurfer) {
        activeWaveSurfer = null;
      }

      setIsPlaying(false);
    };

    const handleTimeUpdate = (time: number): void => {
      setCurrentTime(time);
    };

    const handleFinish = (): void => {
      setIsPlaying(false);

      if (activeWaveSurfer === wavesurfer) {
        activeWaveSurfer = null;
      }
    };

    const handleError = (): void => {
      setHasError(true);
      setIsReady(false);
    };

    wavesurfer.on('ready', handleReady);
    wavesurfer.on('play', handlePlay);
    wavesurfer.on('pause', handlePause);
    wavesurfer.on('timeupdate', handleTimeUpdate);
    wavesurfer.on('finish', handleFinish);
    wavesurfer.on('error', handleError);

    return () => {
      if (activeWaveSurfer === wavesurfer) {
        activeWaveSurfer = null;
      }

      wavesurfer.un('ready', handleReady);
      wavesurfer.un('play', handlePlay);
      wavesurfer.un('pause', handlePause);
      wavesurfer.un('timeupdate', handleTimeUpdate);
      wavesurfer.un('finish', handleFinish);
      wavesurfer.un('error', handleError);
      wavesurfer.destroy();
      wavesurferRef.current = null;
    };
  }, [brandColors, compact, src]);

  useEffect(() => {
    const wavesurfer = wavesurferRef.current;

    if (!wavesurfer) {
      return;
    }

    wavesurfer.setOptions({
      waveColor: brandColors.waveColor,
      progressColor: brandColors.progressColor,
      cursorColor: brandColors.cursorColor,
    });
  }, [brandColors]);

  const isPlain = variant === 'plain';

  return (
    <article
      className={cn(
        isPlain
          ? 'relative'
          : [
              'group relative overflow-hidden rounded-xl border border-border/60',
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

      <div className={cn('relative', isPlain ? undefined : compact ? 'p-3' : 'p-4')}>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlayback}
            disabled={!isReady || hasError}
            aria-label={isPlaying ? t('common.audioPause') : t('common.audioPlay')}
            aria-controls={waveformId}
            className={cn(
              'relative flex shrink-0 items-center justify-center rounded-full',
              'bg-primary text-primary-foreground shadow-md shadow-primary/25',
              'ring-2 ring-accent/35 transition-all duration-200',
              'hover:bg-primary-hover hover:ring-accent/55',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'disabled:cursor-not-allowed disabled:opacity-45',
              compact ? 'h-10 w-10' : 'h-11 w-11',
            )}
          >
            {isPlaying ? (
              <PauseIcon className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
            ) : (
              <PlayIcon className={cn(compact ? 'h-4 w-4' : 'h-5 w-5', 'ms-0.5')} />
            )}
          </button>

          <div className="min-w-0 flex-1">
            {title ? (
              <p className="truncate text-sm font-semibold text-foreground">{title}</p>
            ) : null}
            <p className="text-xs tabular-nums text-muted-foreground">
              {formatAudioTime(currentTime)}
              <span className="mx-1 text-border">/</span>
              {formatAudioTime(duration)}
            </p>
          </div>
        </div>

        <div className={cn('relative', compact ? 'mt-2.5' : 'mt-3.5')}>
          {!isReady && !hasError ? (
            <Shimmer className={cn('absolute inset-0 rounded-lg', compact ? 'h-12' : 'h-16')} />
          ) : null}

          {hasError ? (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">
              {t('common.audioError')}
            </p>
          ) : (
            <div
              id={waveformId}
              ref={containerRef}
              className={cn(
                'w-full cursor-pointer rounded-lg transition-opacity duration-200',
                compact ? 'h-12' : 'h-16',
                !isReady ? 'opacity-0' : 'opacity-100',
              )}
              aria-hidden={!isReady}
            />
          )}
        </div>
      </div>
    </article>
  );
}
