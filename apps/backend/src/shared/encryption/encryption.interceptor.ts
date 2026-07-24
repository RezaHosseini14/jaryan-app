import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Observable, map } from 'rxjs';

import { ENCRYPTION_HEADER } from '@jaryan/shared';

import { SKIP_ENCRYPTION_KEY } from '../constants/encryption-metadata';
import { EncryptionService } from './encryption.service';
import { shouldSkipEncryptionResponse } from './encryption.utils';

@Injectable()
export class EncryptionInterceptor implements NestInterceptor {
  constructor(
    private readonly encryptionService: EncryptionService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (!this.encryptionService.isEncryptionEnabled()) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();

    if (this.shouldSkip(context, request)) {
      return next.handle();
    }

    return next.handle().pipe(
      map((result: unknown) => {
        if (result === undefined) {
          return result;
        }

        const encrypted = this.encryptionService.encryptJson(result);
        const response = context.switchToHttp().getResponse<{ setHeader: (name: string, value: string) => void }>();
        response.setHeader(ENCRYPTION_HEADER, '1');
        return encrypted;
      }),
    );
  }

  private shouldSkip(context: ExecutionContext, request: Request): boolean {
    const skipByDecorator = this.reflector.getAllAndOverride<boolean>(SKIP_ENCRYPTION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skipByDecorator) {
      return true;
    }

    return shouldSkipEncryptionResponse(request);
  }
}
