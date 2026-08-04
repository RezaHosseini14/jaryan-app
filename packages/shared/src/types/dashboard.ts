export interface IDashboardEventsStats {
  readonly total: number;
  readonly published: number;
  readonly draft: number;
  readonly archived: number;
}

export interface IDashboardActivityTrendPoint {
  readonly date: string;
  readonly count: number;
}

export interface IDashboardOverviewStats {
  readonly events: IDashboardEventsStats | null;
  readonly activeUsers: number | null;
  readonly auditLogsTotal: number | null;
}

export interface IDashboardOverviewCharts {
  readonly eventsByStatus: IDashboardEventsStats | null;
  readonly activityTrend: ReadonlyArray<IDashboardActivityTrendPoint> | null;
}

export interface IDashboardOverview {
  readonly stats: IDashboardOverviewStats;
  readonly charts: IDashboardOverviewCharts;
}
