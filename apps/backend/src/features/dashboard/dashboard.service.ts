import { Injectable, Logger } from '@nestjs/common';

import { createAppAbility, type IDashboardOverview } from '@jaryan/shared';

import {
  DashboardRepository,
  type IDashboardRawMetrics,
} from './dashboard.repository';
import { RedisService } from '@/shared/redis/redis.service';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

const DASHBOARD_CACHE_KEY = 'dashboard:overview:raw';
const DASHBOARD_CACHE_TTL_SECONDS = 45;

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    private readonly dashboardRepository: DashboardRepository,
    private readonly redisService: RedisService,
  ) {}

  async getOverview(user: IAuthenticatedUser): Promise<IDashboardOverview> {
    const ability = createAppAbility({
      id: user.id,
      role: user.role,
      permissions: user.permissions,
    });

    const raw = await this.getRawMetricsCached();

    const canReadEvents = ability.can('read', 'Event');
    const canReadUsers = ability.can('read', 'User');
    const canReadAudit = ability.can('read', 'AuditLog');

    return {
      stats: {
        events: canReadEvents ? raw.events : null,
        activeUsers: canReadUsers ? raw.activeUsers : null,
        auditLogsTotal: canReadAudit ? raw.auditLogsTotal : null,
      },
      charts: {
        eventsByStatus: canReadEvents ? raw.events : null,
        activityTrend: canReadAudit ? raw.activityTrend : null,
      },
    };
  }

  private async getRawMetricsCached(): Promise<IDashboardRawMetrics> {
    const cached = await this.readCache();
    if (cached) {
      return cached;
    }

    const raw = await this.dashboardRepository.getRawMetrics();
    await this.writeCache(raw);
    return raw;
  }

  private async readCache(): Promise<IDashboardRawMetrics | null> {
    try {
      const isReady = await this.redisService.ensureReady();
      if (!isReady) {
        return null;
      }

      const payload = await this.redisService.getClient().get(DASHBOARD_CACHE_KEY);
      if (!payload) {
        return null;
      }

      return JSON.parse(payload) as IDashboardRawMetrics;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'unknown redis error';
      this.logger.warn(`Dashboard cache read failed: ${message}`);
      return null;
    }
  }

  private async writeCache(raw: IDashboardRawMetrics): Promise<void> {
    try {
      const isReady = await this.redisService.ensureReady();
      if (!isReady) {
        return;
      }

      await this.redisService
        .getClient()
        .setex(DASHBOARD_CACHE_KEY, DASHBOARD_CACHE_TTL_SECONDS, JSON.stringify(raw));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'unknown redis error';
      this.logger.warn(`Dashboard cache write failed: ${message}`);
    }
  }
}
