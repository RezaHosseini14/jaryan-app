import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { CONTENT_STATUSES } from '@jaryan/shared';

import { PrismaService } from '@/shared/prisma/prisma.service';

export interface IDashboardRawMetrics {
  readonly events: {
    readonly total: number;
    readonly published: number;
    readonly draft: number;
    readonly archived: number;
  };
  readonly activeUsers: number;
  readonly auditLogsTotal: number;
  readonly activityTrend: ReadonlyArray<{
    readonly date: string;
    readonly count: number;
  }>;
}

interface IOverviewAggregateRow {
  readonly active_users: number;
  readonly audit_logs_total: number;
  readonly event_status_counts: ReadonlyArray<{
    readonly status: string;
    readonly count: number;
  }> | null;
  readonly activity_trend: ReadonlyArray<{
    readonly day: string;
    readonly count: number;
  }> | null;
}

const ACTIVITY_TREND_DAYS = 7;

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getRawMetrics(): Promise<IDashboardRawMetrics> {
    const from = this.getActivityTrendFromDate();

    const [row] = await this.prisma.$queryRaw<Array<IOverviewAggregateRow>>(Prisma.sql`
      WITH event_counts AS (
        SELECT status::text AS status, COUNT(*)::int AS count
        FROM events
        WHERE "deletedAt" IS NULL
        GROUP BY status
      ),
      activity AS (
        SELECT to_char(DATE_TRUNC('day', "createdAt"), 'YYYY-MM-DD') AS day,
               COUNT(*)::int AS count
        FROM audit_logs
        WHERE "createdAt" >= ${from}
        GROUP BY day
      )
      SELECT
        (SELECT COUNT(*)::int FROM users WHERE "deletedAt" IS NULL AND "isActive" = true) AS active_users,
        (SELECT COUNT(*)::int FROM audit_logs) AS audit_logs_total,
        COALESCE(
          (SELECT json_agg(json_build_object('status', status, 'count', count)) FROM event_counts),
          '[]'::json
        ) AS event_status_counts,
        COALESCE(
          (SELECT json_agg(json_build_object('day', day, 'count', count) ORDER BY day) FROM activity),
          '[]'::json
        ) AS activity_trend
    `);

    const eventStatusCounts = this.parseJsonArray<{ status: string; count: number }>(
      row?.event_status_counts,
    );
    const activityTrend = this.parseJsonArray<{ day: string; count: number }>(
      row?.activity_trend,
    );

    return {
      events: this.buildEventsStats(eventStatusCounts),
      activeUsers: Number(row?.active_users ?? 0),
      auditLogsTotal: Number(row?.audit_logs_total ?? 0),
      activityTrend: this.buildActivityTrend(activityTrend),
    };
  }

  private parseJsonArray<TItem>(value: unknown): Array<TItem> {
    if (value == null) {
      return [];
    }

    if (typeof value === 'string') {
      return JSON.parse(value) as Array<TItem>;
    }

    if (Array.isArray(value)) {
      return value as Array<TItem>;
    }

    return [];
  }

  private buildEventsStats(
    rows: ReadonlyArray<{ readonly status: string; readonly count: number }>,
  ): IDashboardRawMetrics['events'] {
    let published = 0;
    let draft = 0;
    let archived = 0;

    for (const item of rows) {
      if (item.status === CONTENT_STATUSES.PUBLISHED) {
        published = item.count;
      } else if (item.status === CONTENT_STATUSES.DRAFT) {
        draft = item.count;
      } else if (item.status === CONTENT_STATUSES.ARCHIVED) {
        archived = item.count;
      }
    }

    return {
      total: published + draft + archived,
      published,
      draft,
      archived,
    };
  }

  private buildActivityTrend(
    rows: ReadonlyArray<{ readonly day: string; readonly count: number }>,
  ): IDashboardRawMetrics['activityTrend'] {
    const countsByDay = new Map<string, number>();

    for (const item of rows) {
      countsByDay.set(item.day, item.count);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const points: Array<{ date: string; count: number }> = [];

    for (let offset = ACTIVITY_TREND_DAYS - 1; offset >= 0; offset -= 1) {
      const day = new Date(today);
      day.setDate(today.getDate() - offset);
      const date = this.toDayKey(day);
      points.push({
        date,
        count: countsByDay.get(date) ?? 0,
      });
    }

    return points;
  }

  private getActivityTrendFromDate(): Date {
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - (ACTIVITY_TREND_DAYS - 1));
    return from;
  }

  private toDayKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
