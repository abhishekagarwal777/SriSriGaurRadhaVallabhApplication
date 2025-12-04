import { Request, Response, NextFunction } from 'express';
import config from '../config/env';

/**
 * Error Handler Middleware
 * Centralized error handling for the entire application
 */

// Custom Error Class
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error types interface
interface ErrorResponse {
  success: false;
  message: string;
  error?: string;
  errors?: any[];
  stack?: string;
  statusCode?: number;
}

/**
 * @desc    Handle Mongoose CastError (Invalid ObjectId)
 */
const handleCastError = (error: any): AppError => {
  const message = `Invalid ${error.path}: ${error.value}`;
  return new AppError(message, 400);
};

/**
 * @desc    Handle Mongoose Duplicate Key Error
 */
const handleDuplicateKeyError = (error: any): AppError => {
  const field = Object.keys(error.keyValue)[0];
  const value = error.keyValue[field];
  const message = `${field} '${value}' already exists. Please use a different value.`;
  return new AppError(message, 400);
};

/**
 * @desc    Handle Mongoose Validation Error
 */
const handleValidationError = (error: any): AppError => {
  const errors = Object.values(error.errors).map((el: any) => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return new AppError(message, 400);
};

/**
 * @desc    Handle JWT Errors
 */
const handleJWTError = (): AppError => {
  return new AppError('Invalid token. Please login again.', 401);
};

const handleJWTExpiredError = (): AppError => {
  return new AppError('Your token has expired. Please login again.', 401);
};

/**
 * @desc    Handle Multer File Upload Errors
 */
const handleMulterError = (error: any): AppError => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return new AppError('File too large. Maximum size is 10MB.', 400);
  }
  if (error.code === 'LIMIT_FILE_COUNT') {
    return new AppError('Too many files. Maximum is 30 files.', 400);
  }
  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    return new AppError('Unexpected file field.', 400);
  }
  return new AppError(error.message, 400);
};

/**
 * @desc    Send error response in development
 */
const sendErrorDev = (err: any, res: Response): void => {
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message,
    error: err.name,
    statusCode: err.statusCode,
    stack: err.stack,
    fullError: err,
  });
};

/**
 * @desc    Send error response in production
 */
const sendErrorProd = (err: any, res: Response): void => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message,
    });
  }
  // Programming or unknown error: don't leak error details
  else {
    // Log error for developers
    console.error('ERROR 💥:', err);

    // Send generic message
    res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again later.',
    });
  }
};

/**
 * @desc    Global error handling middleware
 * @access  All routes
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Development error response (detailed)
  if (config.NODE_ENV === 'development') {
    sendErrorDev(err, res);
    return;
  }

  // Production error response (user-friendly)
  let error = { ...err };
  error.message = err.message;
  error.name = err.name;

  // Handle specific error types
  if (err.name === 'CastError') {
    error = handleCastError(err);
  }

  if (err.code === 11000) {
    error = handleDuplicateKeyError(err);
  }

  if (err.name === 'ValidationError') {
    error = handleValidationError(err);
  }

  if (err.name === 'JsonWebTokenError') {
    error = handleJWTError();
  }

  if (err.name === 'TokenExpiredError') {
    error = handleJWTExpiredError();
  }

  if (err.name === 'MulterError') {
    error = handleMulterError(err);
  }

  sendErrorProd(error, res);
};

/**
 * @desc    Handle 404 - Route not found
 * @access  All undefined routes
 */
export const notFound = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const error = new AppError(
    `Route ${req.originalUrl} not found on this server`,
    404
  );
  next(error);
};

/**
 * @desc    Async error wrapper - catches async errors
 * @param   fn - Async function to wrap
 * @returns Wrapped function with error handling
 */
export const catchAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * @desc    Handle unhandled promise rejections
 */
export const handleUnhandledRejection = (server: any): void => {
  process.on('unhandledRejection', (err: Error) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    console.error(err.stack);

    // Close server gracefully
    server.close(() => {
      process.exit(1);
    });
  });
};

/**
 * @desc    Handle uncaught exceptions
 */
export const handleUncaughtException = (): void => {
  process.on('uncaughtException', (err: Error) => {
    console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    console.error(err.stack);
    process.exit(1);
  });
};

/**
 * @desc    Handle SIGTERM signal (graceful shutdown)
 */
export const handleSIGTERM = (server: any): void => {
  process.on('SIGTERM', () => {
    console.log('👋 SIGTERM RECEIVED. Shutting down gracefully...');
    server.close(() => {
      console.log('💥 Process terminated!');
    });
  });
};

export default {
  errorHandler,
  notFound,
  catchAsync,
  AppError,
  handleUnhandledRejection,
  handleUncaughtException,
  handleSIGTERM,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. In app.ts (after all routes):
 *    import { errorHandler, notFound } from './middleware/errorHandler';
 *    
 *    app.use(notFound);           // Handle 404
 *    app.use(errorHandler);       // Handle all errors
 * 
 * 2. In server.ts:
 *    import {
 *      handleUnhandledRejection,
 *      handleUncaughtException,
 *      handleSIGTERM
 *    } from './middleware/errorHandler';
 *    
 *    handleUncaughtException();
 *    const server = app.listen(port);
 *    handleUnhandledRejection(server);
 *    handleSIGTERM(server);
 * 
 * 3. Throw custom errors in controllers:
 *    import { AppError } from '../middleware/errorHandler';
 *    
 *    if (!user) {
 *      throw new AppError('User not found', 404);
 *    }
 * 
 * 4. Wrap async functions:
 *    import { catchAsync } from '../middleware/errorHandler';
 *    
 *    export const getUser = catchAsync(async (req, res, next) => {
 *      const user = await User.findById(req.params.id);
 *      if (!user) {
 *        throw new AppError('User not found', 404);
 *      }
 *      res.json({ success: true, data: user });
 *    });
 * 
 * 5. Use in Express routes:
 *    router.get('/users/:id', catchAsync(getUser));
 * 
 * 
 * ERROR TYPES HANDLED:
 * 
 * - CastError (Invalid MongoDB ObjectId)
 * - Duplicate Key Error (Unique constraint violation)
 * - Validation Error (Mongoose validation)
 * - JsonWebTokenError (Invalid JWT)
 * - TokenExpiredError (Expired JWT)
 * - MulterError (File upload errors)
 * - Custom AppError (Application errors)
 * 
 * 
 * PRODUCTION vs DEVELOPMENT:
 * 
 * Development:
 * - Full error details
 * - Stack trace
 * - Error object
 * 
 * Production:
 * - User-friendly messages
 * - No stack traces
 * - No internal details
 * 
 * 
 * ERROR RESPONSE FORMAT:
 * 
 * {
 *   "success": false,
 *   "message": "User not found",
 *   "error": "NotFoundError",      // Only in development
 *   "statusCode": 404,              // Only in development
 *   "stack": "Error: ..."           // Only in development
 * }
 */