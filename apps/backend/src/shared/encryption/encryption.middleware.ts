import {
  BadRequestException,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

import { ENCRYPTION_HEADER } from '@jaryan/shared';

import { EncryptionService } from './encryption.service';
import {
  requestHasJsonBody,
  shouldSkipEncryptionRequest,
} from './encryption.utils';

@Injectable()
export class EncryptionMiddleware implements NestMiddleware {
  constructor(private readonly encryptionService: EncryptionService) {}

  use(request: Request, _response: Response, next: NextFunction): void {
    if (!this.encryptionService.isEncryptionEnabled()) {
      next();
      return;
    }

    if (shouldSkipEncryptionRequest(request)) {
      next();
      return;
    }

    if (!requestHasJsonBody(request)) {
      next();
      return;
    }

    try {
      const envelope = request.body;

      if (!this.isEncryptedBody(envelope)) {
        throw new BadRequestException('Encrypted payload required');
      }

      request.body = this.encryptionService.decryptJson(envelope);
      request.headers[ENCRYPTION_HEADER.toLowerCase()] = '1';
      next();
    } catch (error: unknown) {
      if (error instanceof BadRequestException) {
        next(error);
        return;
      }

      next(new BadRequestException('Invalid encrypted payload'));
    }
  }

  private isEncryptedBody(value: unknown): boolean {
    return (
      typeof value === 'object' &&
      value !== null &&
      'v' in value &&
      'iv' in value &&
      'payload' in value
    );
  }
}
