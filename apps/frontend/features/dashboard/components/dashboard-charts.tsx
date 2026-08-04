'use client';

import { useMemo, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { EChartsOption } from 'echarts';

import { useChartTheme } from '@/features/dashboard/hooks/use-chart-theme';
import { Icon } from '@/components/ui/icon';
import { Shimmer } from '@/components/ui/shimmer';
import { hexToRgba } from '@/lib/css-colors';
import { getLocaleDirection, type TLocale } from '@/lib/i18n/config';
import { cn } from '@/lib/utils';

const ReactECharts = dynamic(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => <ChartCanvasSkeleton />,
});

function ChartCanvasSkeleton() {
  return <Shimmer className="h-full min-h-[14rem] w-full rounded-xl" aria-hidden="true" />;
}

interface IChartPanelProps {
  readonly title: string;
  readonly iconName: 'calendar-bold' | 'clipboard-list-bold';
  readonly accentClassName: string;
  readonly children?: ReactNode;
  readonly className?: string;
  readonly isLoading?: boolean;
}

function ChartPanel({
  title,
  iconName,
  accentClassName,
  children,
  className,
  isLoading = false,
}: IChartPanelProps) {
  return (
    <section
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border/60 bg-background/40 p-5',
        className,
      )}
      aria-busy={isLoading}
    >
      <div
        className={cn(
          'pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-30',
          accentClassName,
        )}
        aria-hidden="true"
      />
      <div className="relative mb-4 flex items-center gap-2">
        {isLoading || !title ? (
          <Shimmer className="h-8 w-40 rounded-lg" aria-hidden="true" />
        ) : (
          <>
            <span
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm ring-1 ring-white/10',
                accentClassName,
              )}
            >
              <Icon name={iconName} className="text-base" />
            </span>
            <h3 className="font-semibold">{title}</h3>
          </>
        )}
      </div>
      <div className="relative h-[16rem] sm:h-[17.5rem]">
        {isLoading ? <ChartCanvasSkeleton /> : children}
      </div>
    </section>
  );
}

interface IEventsStatusChartProps {
  readonly title: string;
  readonly published: number;
  readonly draft: number;
  readonly archived: number;
  readonly publishedLabel: string;
  readonly draftLabel: string;
  readonly archivedLabel: string;
  readonly totalLabel: string;
  readonly emptyLabel: string;
  readonly locale: TLocale;
  readonly isLoading?: boolean;
}

export function EventsStatusChart({
  title,
  published,
  draft,
  archived,
  publishedLabel,
  draftLabel,
  archivedLabel,
  totalLabel,
  emptyLabel,
  locale,
  isLoading = false,
}: IEventsStatusChartProps) {
  const theme = useChartTheme();
  const isRtl = getLocaleDirection(locale) === 'rtl';
  const total = published + draft + archived;
  const numberFormatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const option = useMemo<EChartsOption>(() => {
    const data = [
      { name: publishedLabel, value: published, itemStyle: { color: theme.emerald } },
      { name: draftLabel, value: draft, itemStyle: { color: theme.amber } },
      { name: archivedLabel, value: archived, itemStyle: { color: theme.muted } },
    ].filter((item) => item.value > 0);

    return {
      animationDuration: 800,
      animationEasing: 'cubicOut',
      textStyle: { fontFamily: 'inherit' },
      tooltip: {
        trigger: 'item',
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: theme.foreground, fontSize: 12 },
        extraCssText: 'border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.08);',
        formatter: (params: unknown) => {
          const item = params as { name?: string; value?: number; percent?: number };
          const value = typeof item.value === 'number' ? item.value : 0;
          const percent = typeof item.percent === 'number' ? item.percent : 0;
          return `${item.name ?? ''}: <b>${numberFormatter.format(value)}</b> (${percent}%)`;
        },
      },
      legend: {
        bottom: 0,
        left: 'center',
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        itemGap: 16,
        textStyle: { color: theme.mutedForeground, fontSize: 12 },
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '74%'],
          center: ['50%', '44%'],
          padAngle: 3,
          itemStyle: {
            borderRadius: 8,
            borderColor: theme.card,
            borderWidth: 3,
            shadowBlur: 12,
            shadowColor: hexToRgba(theme.primary, 0.12),
          },
          label: { show: false },
          emphasis: {
            scale: true,
            scaleSize: 6,
            itemStyle: {
              shadowBlur: 18,
              shadowColor: hexToRgba(theme.primary, 0.22),
            },
          },
          data:
            data.length > 0
              ? data
              : [
                  {
                    name: emptyLabel,
                    value: 1,
                    itemStyle: { color: hexToRgba(theme.border, 0.8) },
                    tooltip: { show: false },
                  },
                ],
        },
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: '36%',
          style: {
            text: numberFormatter.format(total),
            fill: theme.foreground,
            fontSize: 28,
            fontWeight: 700,
            align: 'center',
            verticalAlign: 'middle',
          },
        },
        {
          type: 'text',
          left: 'center',
          top: '48%',
          style: {
            text: totalLabel,
            fill: theme.mutedForeground,
            fontSize: 12,
            align: 'center',
            verticalAlign: 'middle',
          },
        },
      ],
    };
  }, [
    archived,
    archivedLabel,
    draft,
    draftLabel,
    emptyLabel,
    numberFormatter,
    published,
    publishedLabel,
    theme,
    total,
    totalLabel,
  ]);

  return (
    <ChartPanel title={title} iconName="calendar-bold" accentClassName="bg-emerald-600" isLoading={isLoading}>
      {!isLoading ? (
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas', locale: isRtl ? 'FA' : 'EN' }}
          notMerge
        />
      ) : null}
    </ChartPanel>
  );
}

interface IActivityTrendChartProps {
  readonly title: string;
  readonly labels: ReadonlyArray<string>;
  readonly values: ReadonlyArray<number>;
  readonly seriesName: string;
  readonly emptyLabel: string;
  readonly locale: TLocale;
  readonly isLoading?: boolean;
}

export function ActivityTrendChart({
  title,
  labels,
  values,
  seriesName,
  emptyLabel,
  locale,
  isLoading = false,
}: IActivityTrendChartProps) {
  const theme = useChartTheme();
  const isRtl = getLocaleDirection(locale) === 'rtl';
  const hasData = values.some((value) => value > 0);

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 800,
      animationEasing: 'cubicOut',
      textStyle: { fontFamily: 'inherit' },
      grid: {
        left: isRtl ? 12 : 8,
        right: isRtl ? 8 : 12,
        top: 22,
        bottom: 8,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: theme.foreground, fontSize: 12 },
        extraCssText: 'border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.08);',
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: [...labels],
        axisTick: { show: false },
        axisLine: { lineStyle: { color: theme.splitLine } },
        axisLabel: { color: theme.axisLabel, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: {
          lineStyle: { color: theme.splitLine, type: 'dashed' },
        },
        axisLabel: { color: theme.axisLabel, fontSize: 11 },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          name: seriesName,
          type: 'line',
          smooth: 0.4,
          symbol: 'circle',
          symbolSize: 7,
          showSymbol: true,
          lineStyle: {
            width: 3,
            color: theme.primary,
          },
          itemStyle: {
            color: theme.card,
            borderColor: theme.primary,
            borderWidth: 2,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: hexToRgba(theme.primary, 0.28) },
                { offset: 1, color: hexToRgba(theme.primary, 0.02) },
              ],
            },
          },
          data: [...values],
        },
      ],
      graphic: hasData
        ? undefined
        : [
            {
              type: 'text',
              left: 'center',
              top: 'middle',
              style: {
                text: emptyLabel,
                fill: theme.mutedForeground,
                fontSize: 13,
              },
            },
          ],
    };
  }, [emptyLabel, hasData, isRtl, labels, seriesName, theme, values]);

  return (
    <ChartPanel title={title} iconName="clipboard-list-bold" accentClassName="bg-primary" isLoading={isLoading}>
      {!isLoading ? (
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas', locale: isRtl ? 'FA' : 'EN' }}
          notMerge
        />
      ) : null}
    </ChartPanel>
  );
}

export function DashboardChartsSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-hidden="true">
      <ChartPanel title="" iconName="calendar-bold" accentClassName="bg-emerald-600" isLoading />
      <ChartPanel title="" iconName="clipboard-list-bold" accentClassName="bg-primary" isLoading />
    </div>
  );
}
