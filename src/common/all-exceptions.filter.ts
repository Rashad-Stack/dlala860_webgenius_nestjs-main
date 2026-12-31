import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { AbstractHttpAdapter } from '@nestjs/core';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(
    private readonly httpAdapter: AbstractHttpAdapter<
      unknown,
      Request,
      Response
    >,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const httpContext = host.switchToHttp();
    const response = httpContext.getResponse<Response>();
    const request = httpContext.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status =
      isHttpException && typeof exception.getStatus === 'function'
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload: unknown =
      isHttpException && typeof exception.getResponse === 'function'
        ? exception.getResponse()
        : { message: 'Internal server error' };

    const message =
      typeof payload === 'string'
        ? payload
        : isRecord(payload) &&
            'message' in payload &&
            typeof payload.message === 'string'
          ? payload.message
          : 'Internal server error';

    // ===== ADD DETAILED LOGGING HERE =====
    const requestUrl = this.httpAdapter.getRequestUrl(request) as string;
    const requestMethod = this.httpAdapter.getRequestMethod(request) as string;

    // Log error details
    if (status >= 500) {
      // Server errors - log with full details
      this.logger.error(
        `[${requestMethod}] ${requestUrl} - ${message}`,
        exception instanceof Error
          ? exception.stack
          : JSON.stringify(exception),
      );
    } else if (status >= 400) {
      // Client errors - log as warning
      this.logger.warn(`[${requestMethod}] ${requestUrl} - ${message}`);
    }

    // Log request body if present (helpful for debugging POST/PUT/PATCH)
    if (['POST', 'PUT', 'PATCH'].includes(requestMethod) && request.body) {
      this.logger.debug(
        `Request Body: ${JSON.stringify(request.body, null, 2)}`,
      );
    }

    // Log the actual exception object for debugging
    if (exception instanceof Error) {
      this.logger.error(`Exception Details: ${exception.message}`);
      this.logger.error(`Stack Trace: ${exception.stack}`);
    } else {
      this.logger.error(`Exception: ${JSON.stringify(exception, null, 2)}`);
    }
    // ===== END LOGGING =====

    this.httpAdapter.reply(
      response,
      {
        success: false,
        message,
        errors:
          isRecord(payload) && 'errors' in payload ? payload.errors : undefined,
        timestamp: new Date().toISOString(),
        path: requestUrl,
        method: requestMethod,
        // Only include stack trace in development
        ...(process.env.NODE_ENV === 'development' && {
          stack: exception instanceof Error ? exception.stack : undefined,
        }),
      },
      status,
    );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
