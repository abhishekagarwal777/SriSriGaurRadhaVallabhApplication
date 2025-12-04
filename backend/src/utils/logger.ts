import { appendText } from '../services/storageService';

/**
 * Logger Utility (Clean Version)
 * Advanced logging with:
 * - Console output (colored + emojis)
 * - File persistence
 * - Stats tracking
 * - Structured logging for requests, DB, user actions, payments, errors, startup, etc.
 */

// ======================
// LOG LEVELS
// ======================

export enum LogLevel {
  ERROR = 'ERROR',
  WARN = 'WARN',
  INFO = 'INFO',
  DEBUG = 'DEBUG',
  SUCCESS = 'SUCCESS',
}

// ======================
// CONFIG
// ======================

const LOG_CONFIG = {
  enableConsole: process.env.LOG_CONSOLE !== 'false',
  enableFile: process.env.LOG_FILE !== 'false',
  logLevel: (process.env.LOG_LEVEL || 'INFO') as LogLevel,
};

// Priority order
const PRIORITY: Record<LogLevel, number> = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  SUCCESS: 2,
  DEBUG: 3,
};

// ======================
// COLORS + EMOJIS
// ======================

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  gray: '\x1b[90m',
  green: '\x1b[32m',
};

const LEVEL_COLOR: Record<LogLevel, string> = {
  ERROR: COLORS.red,
  WARN: COLORS.yellow,
  INFO: COLORS.blue,
  DEBUG: COLORS.gray,
  SUCCESS: COLORS.green,
};

const LEVEL_EMOJI: Record<LogLevel, string> = {
  ERROR: '❌',
  WARN: '⚠️',
  INFO: 'ℹ️',
  DEBUG: '🐛',
  SUCCESS: '✅',
};

// ======================
// UTIL FUNCTIONS
// ======================

const timestamp = (): string => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(
    t.getDate()
  ).padStart(2, '0')} ${String(t.getHours()).padStart(2, '0')}:${String(
    t.getMinutes()
  ).padStart(2, '0')}:${String(t.getSeconds()).padStart(2, '0')}`;
};

const canLog = (level: LogLevel): boolean =>
  PRIORITY[level] <= PRIORITY[LOG_CONFIG.logLevel];

const formatMessage = (level: LogLevel, message: string, data?: any): string => {
  let msg = `[${timestamp()}] [${level}] ${message}`;
  if (data !== undefined) {
    msg += `\n${typeof data === 'object' ? JSON.stringify(data, null, 2) : data}`;
  }
  return msg;
};

const logFileName = (): string => {
  const t = new Date();
  return `app-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(
    t.getDate()
  ).padStart(2, '0')}.log`;
};

// ======================
// OUTPUT FUNCTIONS
// ======================

const writeConsole = (level: LogLevel, message: string) => {
  if (!LOG_CONFIG.enableConsole) return;

  const color = LEVEL_COLOR[level];
  const emoji = LEVEL_EMOJI[level];
  const out = `${color}${emoji} ${message}${COLORS.reset}`;

  if (level === LogLevel.ERROR) console.error(out);
  else if (level === LogLevel.WARN) console.warn(out);
  else console.log(out);
};

const writeFile = async (message: string): Promise<void> => {
  if (!LOG_CONFIG.enableFile) return;
  try {
    await appendText(message, logFileName(), 'logs');
  } catch (err) {
    console.error('Failed to write log file:', err);
  }
};

// ======================
// CORE LOG FUNCTION
// ======================

const baseLog = async (level: LogLevel, message: string, data?: any): Promise<void> => {
  if (!canLog(level)) return;

  const formatted = formatMessage(level, message, data);

  writeConsole(level, formatted);
  await writeFile(formatted);
};

// ======================
// STATISTICS
// ======================

let STATS = {
  error: 0,
  warn: 0,
  info: 0,
  debug: 0,
  success: 0,
};

const incrementStats = (level: LogLevel) => {
  if (level in STATS) {
    // @ts-ignore
    STATS[level.toLowerCase()]++;
  }
};

const wrappedLog: typeof baseLog = async (level, message, data) => {
  incrementStats(level);
  await baseLog(level, message, data);
};

// ======================
// PUBLIC BASE LOGGERS
// ======================

export const error = (msg: string, data?: any) => wrappedLog(LogLevel.ERROR, msg, data);
export const warn = (msg: string, data?: any) => wrappedLog(LogLevel.WARN, msg, data);
export const info = (msg: string, data?: any) => wrappedLog(LogLevel.INFO, msg, data);
export const debug = (msg: string, data?: any) => wrappedLog(LogLevel.DEBUG, msg, data);
export const success = (msg: string, data?: any) => wrappedLog(LogLevel.SUCCESS, msg, data);

// ======================
// SPECIALIZED LOGGERS
// ======================

// HTTP
export const logRequest = (method: string, url: string, status: number, ms: number) =>
  wrappedLog(status >= 400 ? LogLevel.ERROR : LogLevel.INFO, `${method} ${url} - ${status} - ${ms}ms`);

// DB
export const logQuery = (op: string, model: string, ms: number) =>
  wrappedLog(LogLevel.DEBUG, `DB ${op} on ${model} - ${ms}ms`);

// USER / ADMIN
export const logUserAction = (id: string, action: string, details?: any) =>
  wrappedLog(LogLevel.INFO, `User ${id} - ${action}`, details);

export const logAdminAction = (id: string, action: string, details?: any) =>
  wrappedLog(LogLevel.INFO, `Admin ${id} - ${action}`, details);

// AUTH
export const logLogin = (identifier: string, ok: boolean, ip?: string) =>
  wrappedLog(
    ok ? LogLevel.SUCCESS : LogLevel.WARN,
    `Login ${ok ? 'successful' : 'failed'} - ${identifier}${ip ? ` from ${ip}` : ''}`
  );

export const logLogout = (id: string) => wrappedLog(LogLevel.INFO, `User logged out - ${id}`);

// PAYMENTS
export const logPayment = (user: string, amount: number, status: string, orderId: string) =>
  wrappedLog(
    status === 'failed' ? LogLevel.ERROR : LogLevel.INFO,
    `Payment ${status} - User:${user}, Amount: ₹${amount}, Order:${orderId}`
  );

// COUPONS
export const logCouponGeneration = (id: string, code: string, fest: string) =>
  wrappedLog(LogLevel.INFO, `Coupon generated - User:${id}, Code:${code}, Festival:${fest}`);

export const logCouponScan = (admin: string, code: string, user: string) =>
  wrappedLog(LogLevel.INFO, `Coupon scanned - Admin:${admin}, Code:${code}, User:${user}`);

// ERRORS
export const logError = (err: Error, ctx?: string) =>
  wrappedLog(LogLevel.ERROR, ctx ? `${ctx}: ${err.message}` : err.message, {
    stack: err.stack,
    name: err.name,
  });

export const logUnhandledRejection = (reason: any, promise: Promise<any>) =>
  wrappedLog(LogLevel.ERROR, 'Unhandled Promise Rejection', {
    reason,
    promise: String(promise),
  });

export const logUncaughtException = (err: Error) =>
  wrappedLog(LogLevel.ERROR, 'Uncaught Exception', {
    message: err.message,
    stack: err.stack,
  });

// STARTUP
export const logServerStart = (port: number, env: string) =>
  wrappedLog(LogLevel.SUCCESS, `🚀 Server started on ${port} in ${env} mode`);

export const logDatabaseConnection = (db: string) =>
  wrappedLog(LogLevel.SUCCESS, `📦 Connected to DB: ${db}`);

// ======================
// STATS API
// ======================

export const getLogStats = () => ({ ...STATS });

export const resetLogStats = () => {
  STATS = { error: 0, warn: 0, info: 0, debug: 0, success: 0 };
};

// ======================
// DEFAULT EXPORT
// ======================

export default {
  error,
  warn,
  info,
  debug,
  success,
  logRequest,
  logQuery,
  logUserAction,
  logAdminAction,
  logPayment,
  logCouponGeneration,
  logCouponScan,
  logLogin,
  logLogout,
  logError,
  logUnhandledRejection,
  logUncaughtException,
  logServerStart,
  logDatabaseConnection,
  getLogStats,
  resetLogStats,
};
























// import fs from 'fs';
// import path from 'path';
// import { appendText } from '../services/storageService';

// /**
//  * Logger Utility
//  * Advanced logging with file persistence and console output
//  */

// // ======================
// // LOG LEVELS
// // ======================

// export enum LogLevel {
//   ERROR = 'ERROR',
//   WARN = 'WARN',
//   INFO = 'INFO',
//   DEBUG = 'DEBUG',
//   SUCCESS = 'SUCCESS',
// }

// // ======================
// // LOG COLORS (Console)
// // ======================

// const colors = {
//   reset: '\x1b[0m',
//   red: '\x1b[31m',
//   green: '\x1b[32m',
//   yellow: '\x1b[33m',
//   blue: '\x1b[34m',
//   magenta: '\x1b[35m',
//   cyan: '\x1b[36m',
//   white: '\x1b[37m',
//   gray: '\x1b[90m',
// };

// // ======================
// // LOG CONFIGURATION
// // ======================

// const LOG_CONFIG = {
//   enableConsole: process.env.LOG_CONSOLE !== 'false',
//   enableFile: process.env.LOG_FILE !== 'false',
//   logLevel: (process.env.LOG_LEVEL || 'INFO') as LogLevel,
//   dateFormat: 'YYYY-MM-DD HH:mm:ss',
// };

// // ======================
// // LOG LEVEL PRIORITY
// // ======================

// const logLevelPriority: Record<LogLevel, number> = {
//   [LogLevel.ERROR]: 0,
//   [LogLevel.WARN]: 1,
//   [LogLevel.INFO]: 2,
//   [LogLevel.DEBUG]: 3,
//   [LogLevel.SUCCESS]: 2,
// };

// // ======================
// // HELPER FUNCTIONS
// // ======================

// /**
//  * @desc    Format date for logging
//  * @returns string - Formatted date
//  */
// const formatDate = (): string => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, '0');
//   const day = String(now.getDate()).padStart(2, '0');
//   const hours = String(now.getHours()).padStart(2, '0');
//   const minutes = String(now.getMinutes()).padStart(2, '0');
//   const seconds = String(now.getSeconds()).padStart(2, '0');

//   return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
// };

// /**
//  * @desc    Get color for log level
//  * @param   level - Log level
//  * @returns string - Color code
//  */
// const getColorForLevel = (level: LogLevel): string => {
//   switch (level) {
//     case LogLevel.ERROR:
//       return colors.red;
//     case LogLevel.WARN:
//       return colors.yellow;
//     case LogLevel.INFO:
//       return colors.blue;
//     case LogLevel.DEBUG:
//       return colors.gray;
//     case LogLevel.SUCCESS:
//       return colors.green;
//     default:
//       return colors.white;
//   }
// };

// /**
//  * @desc    Get emoji for log level
//  * @param   level - Log level
//  * @returns string - Emoji
//  */
// const getEmojiForLevel = (level: LogLevel): string => {
//   switch (level) {
//     case LogLevel.ERROR:
//       return '❌';
//     case LogLevel.WARN:
//       return '⚠️';
//     case LogLevel.INFO:
//       return 'ℹ️';
//     case LogLevel.DEBUG:
//       return '🐛';
//     case LogLevel.SUCCESS:
//       return '✅';
//     default:
//       return '📝';
//   }
// };

// /**
//  * @desc    Check if log should be displayed based on level
//  * @param   level - Log level
//  * @returns boolean
//  */
// const shouldLog = (level: LogLevel): boolean => {
//   const currentPriority = logLevelPriority[LOG_CONFIG.logLevel];
//   const messagePriority = logLevelPriority[level];
//   return messagePriority <= currentPriority;
// };

// /**
//  * @desc    Format message for display
//  * @param   level - Log level
//  * @param   message - Log message
//  * @param   data - Additional data
//  * @returns string - Formatted message
//  */
// const formatMessage = (level: LogLevel, message: string, data?: any): string => {
//   const timestamp = formatDate();
//   let formattedMessage = `[${timestamp}] [${level}] ${message}`;

//   if (data !== undefined) {
//     if (typeof data === 'object') {
//       formattedMessage += `\n${JSON.stringify(data, null, 2)}`;
//     } else {
//       formattedMessage += ` ${data}`;
//     }
//   }

//   return formattedMessage;
// };

// /**
//  * @desc    Get log file name based on date
//  * @returns string - Log file name
//  */
// const getLogFileName = (): string => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, '0');
//   const day = String(now.getDate()).padStart(2, '0');

//   return `app-${year}-${month}-${day}.log`;
// };

// /**
//  * @desc    Write log to console
//  * @param   level - Log level
//  * @param   message - Formatted message
//  */
// const logToConsole = (level: LogLevel, message: string): void => {
//   if (!LOG_CONFIG.enableConsole) return;

//   const color = getColorForLevel(level);
//   const emoji = getEmojiForLevel(level);
//   const coloredMessage = `${color}${emoji} ${message}${colors.reset}`;

//   switch (level) {
//     case LogLevel.ERROR:
//       console.error(coloredMessage);
//       break;
//     case LogLevel.WARN:
//       console.warn(coloredMessage);
//       break;
//     default:
//       console.log(coloredMessage);
//   }
// };

// /**
//  * @desc    Write log to file
//  * @param   message - Formatted message
//  */
// const logToFile = async (message: string): Promise<void> => {
//   if (!LOG_CONFIG.enableFile) return;

//   try {
//     const fileName = getLogFileName();
//     await appendText(message, fileName, 'logs');
//   } catch (error) {
//     console.error('Failed to write to log file:', error);
//   }
// };

// /**
//  * @desc    Core logging function
//  * @param   level - Log level
//  * @param   message - Log message
//  * @param   data - Additional data
//  */
// const log = async (level: LogLevel, message: string, data?: any): Promise<void> => {
//   if (!shouldLog(level)) return;

//   const formattedMessage = formatMessage(level, message, data);

//   logToConsole(level, formattedMessage);
//   await logToFile(formattedMessage);
// };

// // ======================
// // PUBLIC API
// // ======================

// /**
//  * @desc    Log error message
//  * @param   message - Error message
//  * @param   data - Additional data (error object, stack trace, etc.)
//  */
// export const error = async (message: string, data?: any): Promise<void> => {
//   await wrappedLog(LogLevel.ERROR, message, data);
// };

// /**
//  * @desc    Log warning message
//  * @param   message - Warning message
//  * @param   data - Additional data
//  */
// export const warn = async (message: string, data?: any): Promise<void> => {
//   await wrappedLog(LogLevel.WARN, message, data);
// };

// /**
//  * @desc    Log info message
//  * @param   message - Info message
//  * @param   data - Additional data
//  */
// export const info = async (message: string, data?: any): Promise<void> => {
//   await wrappedlog(LogLevel.INFO, message, data);
// };

// /**
//  * @desc    Log debug message
//  * @param   message - Debug message
//  * @param   data - Additional data
//  */
// export const debug = async (message: string, data?: any): Promise<void> => {
//   await wrappedlog(LogLevel.DEBUG, message, data);
// };

// /**
//  * @desc    Log success message
//  * @param   message - Success message
//  * @param   data - Additional data
//  */
// export const success = async (message: string, data?: any): Promise<void> => {
//   await wrappedlog(LogLevel.SUCCESS, message, data);
// };

// // ======================
// // REQUEST LOGGING
// // ======================

// /**
//  * @desc    Log HTTP request
//  * @param   method - HTTP method
//  * @param   url - Request URL
//  * @param   statusCode - Response status code
//  * @param   duration - Request duration in ms
//  */
// export const logRequest = async (
//   method: string,
//   url: string,
//   statusCode: number,
//   duration: number
// ): Promise<void> => {
//   const level = statusCode >= 400 ? LogLevel.ERROR : LogLevel.INFO;
//   const message = `${method} ${url} - ${statusCode} - ${duration}ms`;
//   await wrappedlog(level, message);
// };

// /**
//  * @desc    Log database query
//  * @param   operation - Database operation (find, create, update, delete)
//  * @param   model - Model name
//  * @param   duration - Query duration in ms
//  */
// export const logQuery = async (
//   operation: string,
//   model: string,
//   duration: number
// ): Promise<void> => {
//   const message = `DB ${operation} on ${model} - ${duration}ms`;
//   await wrappedlog(LogLevel.DEBUG, message);
// };

// // ======================
// // USER ACTION LOGGING
// // ======================

// /**
//  * @desc    Log user action
//  * @param   userId - User ID
//  * @param   action - Action performed
//  * @param   details - Action details
//  */
// export const logUserAction = async (
//   userId: string,
//   action: string,
//   details?: any
// ): Promise<void> => {
//   const message = `User ${userId} - ${action}`;
//   await wrappedlog(LogLevel.INFO, message, details);
// };

// /**
//  * @desc    Log admin action
//  * @param   adminId - Admin ID
//  * @param   action - Action performed
//  * @param   details - Action details
//  */
// export const logAdminAction = async (
//   adminId: string,
//   action: string,
//   details?: any
// ): Promise<void> => {
//   const message = `Admin ${adminId} - ${action}`;
//   await wrappedlog(LogLevel.INFO, message, details);
// };

// // ======================
// // PAYMENT LOGGING
// // ======================

// /**
//  * @desc    Log payment event
//  * @param   userId - User ID
//  * @param   amount - Payment amount
//  * @param   status - Payment status
//  * @param   orderId - Order ID
//  */
// export const logPayment = async (
//   userId: string,
//   amount: number,
//   status: string,
//   orderId: string
// ): Promise<void> => {
//   const message = `Payment ${status} - User: ${userId}, Amount: ₹${amount}, Order: ${orderId}`;
//   const level = status === 'failed' ? LogLevel.ERROR : LogLevel.INFO;
//   await wrappedlog(level, message);
// };

// // ======================
// // COUPON LOGGING
// // ======================

// /**
//  * @desc    Log coupon generation
//  * @param   userId - User ID
//  * @param   couponCode - Coupon code
//  * @param   festivalName - Festival name
//  */
// export const logCouponGeneration = async (
//   userId: string,
//   couponCode: string,
//   festivalName: string
// ): Promise<void> => {
//   const message = `Coupon generated - User: ${userId}, Code: ${couponCode}, Festival: ${festivalName}`;
//   await wrappedlog(LogLevel.INFO, message);
// };

// /**
//  * @desc    Log coupon scan
//  * @param   adminId - Admin ID who scanned
//  * @param   couponCode - Coupon code
//  * @param   userId - User ID who owns coupon
//  */
// export const logCouponScan = async (
//   adminId: string,
//   couponCode: string,
//   userId: string
// ): Promise<void> => {
//   const message = `Coupon scanned - Admin: ${adminId}, Code: ${couponCode}, User: ${userId}`;
//   await wrappedlog(LogLevel.INFO, message);
// };

// // ======================
// // AUTH LOGGING
// // ======================

// /**
//  * @desc    Log login attempt
//  * @param   identifier - Email or mobile number
//  * @param   success - Whether login was successful
//  * @param   ip - IP address
//  */
// export const logLogin = async (
//   identifier: string,
//   success: boolean,
//   ip?: string
// ): Promise<void> => {
//   const level = success ? LogLevel.SUCCESS : LogLevel.WARN;
//   const status = success ? 'successful' : 'failed';
//   const message = `Login ${status} - ${identifier}${ip ? ` from ${ip}` : ''}`;
//   await wrappedlog(level, message);
// };

// /**
//  * @desc    Log logout
//  * @param   userId - User ID
//  */
// export const logLogout = async (userId: string): Promise<void> => {
//   const message = `User logged out - ${userId}`;
//   await wrappedlog(LogLevel.INFO, message);
// };

// // ======================
// // ERROR LOGGING
// // ======================

// /**
//  * @desc    Log application error
//  * @param   error - Error object
//  * @param   context - Error context
//  */
// export const logError = async (error: Error, context?: string): Promise<void> => {
//   const message = context ? `${context}: ${error.message}` : error.message;
//   await wrappedlog(LogLevel.ERROR, message, {
//     stack: error.stack,
//     name: error.name,
//   });
// };

// /**
//  * @desc    Log unhandled rejection
//  * @param   reason - Rejection reason
//  * @param   promise - Promise that was rejected
//  */
// export const logUnhandledRejection = async (reason: any, promise: Promise<any>): Promise<void> => {
//   const message = 'Unhandled Promise Rejection';
//   await wrappedlog(LogLevel.ERROR, message, {
//     reason: reason,
//     promise: String(promise),
//   });
// };

// /**
//  * @desc    Log uncaught exception
//  * @param   error - Error object
//  */
// export const logUncaughtException = async (error: Error): Promise<void> => {
//   const message = 'Uncaught Exception';
//   await wrappedlog(LogLevel.ERROR, message, {
//     message: error.message,
//     stack: error.stack,
//   });
// };

// // ======================
// // STARTUP LOGGING
// // ======================

// /**
//  * @desc    Log server startup
//  * @param   port - Server port
//  * @param   env - Environment
//  */
// export const logServerStart = async (port: number, env: string): Promise<void> => {
//   const message = `🚀 Server started on port ${port} in ${env} mode`;
//   await wrappedlog(LogLevel.SUCCESS, message);
// };

// /**
//  * @desc    Log database connection
//  * @param   dbName - Database name
//  */
// export const logDatabaseConnection = async (dbName: string): Promise<void> => {
//   const message = `📦 Connected to database: ${dbName}`;
//   await wrappedlog(LogLevel.SUCCESS, message);
// };

// // ======================
// // STATISTICS
// // ======================

// let logStats = {
//   error: 0,
//   warn: 0,
//   info: 0,
//   debug: 0,
//   success: 0,
// };

// /**
//  * @desc    Increment log statistics
//  * @param   level - Log level
//  */
// const incrementStats = (level: LogLevel): void => {
//   switch (level) {
//     case LogLevel.ERROR:
//       logStats.error++;
//       break;
//     case LogLevel.WARN:
//       logStats.warn++;
//       break;
//     case LogLevel.INFO:
//       logStats.info++;
//       break;
//     case LogLevel.DEBUG:
//       logStats.debug++;
//       break;
//     case LogLevel.SUCCESS:
//       logStats.success++;
//       break;
//   }
// };

// /**
//  * @desc    Get log statistics
//  * @returns object - Log statistics
//  */
// export const getLogStats = (): typeof logStats => {
//   return { ...logStats };
// };

// /**
//  * @desc    Reset log statistics
//  */
// export const resetLogStats = (): void => {
//   logStats = {
//     error: 0,
//     warn: 0,
//     info: 0,
//     debug: 0,
//     success: 0,
//   };
// };

// // Update log function to track stats
// const originalLogFunction = log;

// const wrappedLog: typeof log = async (level: LogLevel, message: string, data?: any) => {
//   incrementStats(level);
//   await originalLogFunction(level, message, data);
// };


// // ======================
// // EXPORT ALL
// // ======================

// export default {
//   error,
//   warn,
//   info,
//   debug,
//   success,
//   logRequest,
//   logQuery,
//   logUserAction,
//   logAdminAction,
//   logPayment,
//   logCouponGeneration,
//   logCouponScan,
//   logLogin,
//   logLogout,
//   logError,
//   logUnhandledRejection,
//   logUncaughtException,
//   logServerStart,
//   logDatabaseConnection,
//   getLogStats,
//   resetLogStats,
// };

// /**
//  * USAGE EXAMPLES:
//  * 
//  * 1. Basic logging:
//  *    import { info, error, success } from '../utils/logger';
//  *    
//  *    await info('Server starting...');
//  *    await success('User registered successfully');
//  *    await error('Database connection failed', dbError);
//  * 
//  * 2. Request logging middleware:
//  *    import { logRequest } from '../utils/logger';
//  *    
//  *    app.use((req, res, next) => {
//  *      const startTime = Date.now();
//  *      
//  *      res.on('finish', () => {
//  *        const duration = Date.now() - startTime;
//  *        logRequest(req.method, req.originalUrl, res.statusCode, duration);
//  *      });
//  *      
//  *      next();
//  *    });
//  * 
//  * 3. User action logging:
//  *    import { logUserAction } from '../utils/logger';
//  *    
//  *    await logUserAction(user._id, 'Coupon generated', {
//  *      couponCode: coupon.couponCode,
//  *      festivalName: festival.name,
//  *    });
//  * 
//  * 4. Error logging:
//  *    import { logError } from '../utils/logger';
//  *    
//  *    try {
//  *      await User.create(userData);
//  *    } catch (error) {
//  *      await logError(error, 'User registration failed');
//  *      throw error;
//  *    }
//  * 
//  * 5. Payment logging:
//  *    import { logPayment } from '../utils/logger';
//  *    
//  *    await logPayment(
//  *      user._id,
//  *      50,
//  *      'captured',
//  *      'order_ABC123'
//  *    );
//  * 
//  * 6. Server startup:
//  *    import { logServerStart, logDatabaseConnection } from '../utils/logger';
//  *    
//  *    await logDatabaseConnection('iskcon_bhopal');
//  *    await logServerStart(5000, 'production');
//  * 
//  * 
//  * ENVIRONMENT VARIABLES:
//  * 
//  * LOG_CONSOLE=true          # Enable console logging (default: true)
//  * LOG_FILE=true             # Enable file logging (default: true)
//  * LOG_LEVEL=INFO            # Log level: ERROR, WARN, INFO, DEBUG (default: INFO)
//  * 
//  * 
//  * LOG LEVELS:
//  * 
//  * ERROR   - Critical errors that need immediate attention
//  * WARN    - Warning messages (non-critical issues)
//  * INFO    - General information (default)
//  * DEBUG   - Detailed debug information
//  * SUCCESS - Success messages
//  * 
//  * Priority: ERROR (0) > WARN (1) > INFO (2) > DEBUG (3)
//  * 
//  * If LOG_LEVEL=WARN, only ERROR and WARN will be logged.
//  * 
//  * 
//  * LOG FILE FORMAT:
//  * 
//  * File name: app-2025-11-05.log (one file per day)
//  * Location: backend/storage/logs/
//  * 
//  * Format:
//  * [2025-11-05 14:30:45] [INFO] Server started on port 5000
//  * [2025-11-05 14:30:46] [ERROR] Database connection failed
//  * {
//  *   "message": "ECONNREFUSED",
//  *   "stack": "Error: connect ECONNREFUSED..."
//  * }
//  * 
//  * 
//  * CONSOLE OUTPUT:
//  * 
//  * ✅ [2025-11-05 14:30:45] [SUCCESS] Server started on port 5000
//  * ❌ [2025-11-05 14:30:46] [ERROR] Database connection failed
//  * ⚠️ [2025-11-05 14:30:47] [WARN] High memory usage detected
//  * ℹ️ [2025-11-05 14:30:48] [INFO] User logged in
//  * 🐛 [2025-11-05 14:30:49] [DEBUG] Query took 150ms
//  * 
//  * 
//  * BEST PRACTICES:
//  * 
//  * ✅ Log important events (login, payment, errors)
//  * ✅ Include context (user ID, order ID, etc.)
//  * ✅ Log errors with stack traces
//  * ✅ Use appropriate log levels
//  * ✅ Keep log messages concise
//  * ❌ Don't log sensitive data (passwords, tokens)
//  * ❌ Don't log too much in production (use INFO level)
//  * ❌ Don't log inside tight loops
//  * 
//  * 
//  * PRODUCTION SETUP:
//  * 
//  * 1. Set appropriate log level:
//  *    LOG_LEVEL=WARN (only errors and warnings)
//  * 
//  * 2. Use log rotation (install rotating-file-stream):
//  *    npm install rotating-file-stream
//  * 
//  * 3. Consider centralized logging:
//  *    - Send logs to CloudWatch (AWS)
//  *    - Use Loggly, Papertrail, or Datadog
//  *    - Set up alerts for errors
//  * 
//  * 
//  * LOG STATISTICS:
//  * 
//  * import { getLogStats } from '../utils/logger';
//  * 
//  * const stats = getLogStats();
//  * console.log(stats);
//  * // { error: 5, warn: 12, info: 150, debug: 0, success: 45 }
//  */