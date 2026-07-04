import { Controller, Get, Post, Body, Res, Req, HttpCode, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import { Public } from '@/shared/decorators/public.decorator';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ipAddress = request.ip ?? 'unknown';
    const result = await this.authService.login(dto, ipAddress);

    this.setRefreshCookie(response, result.refreshToken);

    return {
      message: 'Login successful',
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const cookieName = this.authService.getRefreshTokenCookieName();
    const refreshToken = request.cookies?.[cookieName] as string | undefined;

    try {
      const result = await this.authService.refresh(refreshToken ?? '');
      this.setRefreshCookie(response, result.refreshToken);

      return {
        message: 'Token refreshed',
        data: {
          accessToken: result.accessToken,
          user: result.user,
        },
      };
    } catch (error: unknown) {
      response.clearCookie(cookieName, {
        httpOnly: true,
        secure: this.authService.isCookieSecure(),
        sameSite: 'strict',
        path: '/',
      });
      throw error;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @CurrentUser() user: IAuthenticatedUser,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const cookieName = this.authService.getRefreshTokenCookieName();
    const refreshToken = request.cookies?.[cookieName] as string | undefined;
    const ipAddress = request.ip ?? 'unknown';

    await this.authService.logout(refreshToken, user.id, ipAddress);
    response.clearCookie(cookieName);

    return {
      message: 'Logout successful',
      data: null,
    };
  }

  @Get('me')
  async getProfile(@CurrentUser() user: IAuthenticatedUser) {
    const profile = await this.authService.getProfile(user.id);

    return {
      message: 'Profile retrieved',
      data: profile,
    };
  }

  private setRefreshCookie(response: Response, token: string): void {
    response.cookie(this.authService.getRefreshTokenCookieName(), token, {
      httpOnly: true,
      secure: this.authService.isCookieSecure(),
      sameSite: 'strict',
      maxAge: this.authService.getRefreshTokenMaxAge(),
      path: '/',
    });
  }
}
