import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export default function errorHandler(
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  // Log error details
  logger.error('Error occurred:', {
    error: {
      message: error.message,
      stack: error.stack,
      statusCode,
      isOperational: error.isOperational,
    },
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    },
  });

  // Don't leak error details in production
  const clientMessage =
    process.env.NODE_ENV === 'production'
      ? statusCode === 500
        ? 'Internal Server Error'
        : message
      : message;

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: clientMessage,
    ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
  });
}
