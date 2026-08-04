import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';

import { ENCRYPTION_HEADER, type IApiErrorResponse } from '@jaryan/shared';

import { EncryptionService } from '@/shared/encryption/encryption.service';
import { shouldSkipEncryptionResponse } from '@/shared/encryption/encryption.utils';

const TRANSIENT_PRISMA_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017']);

@Catch()
@Injectable()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly encryptionService: EncryptionService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      const errorBody: IApiErrorResponse = {
        success: false,
        message: this.extractMessage(exceptionResponse, exception.message),
        data: this.extractData(exceptionResponse),
      };

      this.sendResponse(response, request, status, errorBody);
      return;
    }

    if (this.isTransientDatabaseError(exception)) {
      console.error('Database unavailable:', exception);

      const errorBody: IApiErrorResponse = {
        success: false,
        message: 'Database temporarily unavailable. Please retry.',
        data: null,
      };

      this.sendResponse(response, request, HttpStatus.SERVICE_UNAVAILABLE, errorBody);
      return;
    }

    console.error('Unhandled exception:', exception);

    const errorBody: IApiErrorResponse = {
      success: false,
      message: 'Internal server error',
      data: null,
    };

    this.sendResponse(response, request, HttpStatus.INTERNAL_SERVER_ERROR, errorBody);
  }

  private isTransientDatabaseError(exception: unknown): boolean {
    if (exception instanceof Prisma.PrismaClientInitializationError) {
      return true;
    }

    return (
      exception instanceof Prisma.PrismaClientKnownRequestError &&
      TRANSIENT_PRISMA_CODES.has(exception.code)
    );
  }

  private sendResponse(
    response: Response,
    request: Request,
    status: number,
    body: IApiErrorResponse,
  ): void {
    if (
      this.encryptionService.isEncryptionEnabled() &&
      !shouldSkipEncryptionResponse(request)
    ) {
      response.setHeader(ENCRYPTION_HEADER, '1');
      response.status(status).json(this.encryptionService.encryptJson(body));
      return;
    }

    response.status(status).json(body);
  }

  private extractMessage(response: string | object, fallback: string): string {
    if (typeof response === 'string') return response;

    if (typeof response === 'object' && response !== null && 'message' in response) {
      const message = (response as { message: string | string[] }).message;
      return Array.isArray(message) ? message.join(', ') : message;
    }

    return fallback;
  }

  private extractData(
    response: string | object,
  ): IApiErrorResponse['data'] {
    if (typeof response !== 'object' || response === null) return null;

    if ('errors' in response) {
      const errors = (response as { errors: ReadonlyArray<{ field: string; message: string }> })
        .errors;
      return { errors };
    }

    if (Array.isArray((response as { message: unknown }).message)) {
      const messages = (response as { message: string[] }).message;
      return {
        errors: messages.map((msg, index) => ({
          field: `field_${index}`,
          message: msg,
        })),
      };
    }

    return null;
  }
}
