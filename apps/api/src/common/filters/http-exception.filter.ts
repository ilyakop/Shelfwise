import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

interface ErrorShape {
  statusCode: number;
  path: string;
  timestamp: string;
  message: string | string[];
  error: string;
}

/**
 * Normalizes every thrown error (HttpException or otherwise) into one JSON
 * shape so frontend error handling doesn't need to branch on error source.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = isHttpException ? exception.getResponse() : null;

    const message =
      body && typeof body === 'object' && 'message' in body
        ? (body as { message: string | string[] }).message
        : isHttpException
          ? exception.message
          : 'Internal server error';

    const error =
      body && typeof body === 'object' && 'error' in body
        ? (body as { error: string }).error
        : HttpStatus[statusCode];

    const shape: ErrorShape = {
      statusCode,
      path: request.url,
      timestamp: new Date().toISOString(),
      message,
      error,
    };

    response.status(statusCode).json(shape);
  }
}
