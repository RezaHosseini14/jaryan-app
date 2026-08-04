import { Controller, Get } from '@nestjs/common';

import { DashboardService } from './dashboard.service';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  async getOverview(@CurrentUser() user: IAuthenticatedUser) {
    const data = await this.dashboardService.getOverview(user);

    return {
      message: 'Dashboard overview retrieved',
      data,
    };
  }
}
