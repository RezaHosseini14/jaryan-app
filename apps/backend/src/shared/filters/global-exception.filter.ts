import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

import type { IApiErrorResponse } from '@jaryan/shared';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      const errorBody: IApiErrorResponse = {
        success: false,
        message: this.extractMessage(exceptionResponse, exception.message),
        data: this.extractData(exceptionResponse),
      };

      response.status(status).json(errorBody);
      return;
    }

    console.error('Unhandled exception:', exception);

    const errorBody: IApiErrorResponse = {
      success: false,
      message: 'Internal server error',
      data: null,
    };

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(errorBody);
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
