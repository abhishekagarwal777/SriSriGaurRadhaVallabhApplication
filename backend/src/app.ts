import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { AppError, errorHandler } from './middleware/errorHandler';
import { info } from './utils/logger';

// Import Routes
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import adminRoutes from './routes/adminRoutes';
import couponRoutes from './routes/couponRoutes';
import darshanRoutes from './routes/darshanRoutes';
import eventRoutes from './routes/eventRoutes';
import festivalRoutes from './routes/festivalRoutes';
import gitaRoutes from './routes/gitaRoutes';
import lectureRoutes from './routes/lectureRoutes';
import bookRoutes from './routes/bookRoutes';
import sankirtanRoutes from './routes/sankirtanRoutes';

/**
 * Express Application Configuration
 * Configures middleware, routes, and error handling
 */

const app: Application = express();

// ==================== TRUST PROXY ====================
// Enable trust proxy for accurate IP addresses behind reverse proxies (nginx, etc.)
app.set('trust proxy', 1);

// ==================== SECURITY MIDDLEWARE ====================

/**
 * Helmet - Sets various HTTP headers for security
 * - Prevents clickjacking
 * - XSS protection
 * - Content type sniffing prevention
 */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

/**
 * CORS - Cross-Origin Resource Sharing
 * Allows frontend to communicate with backend
 */
const corsOptions = {
  origin: function (origin: string | undefined, callback: Function) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    // In development, allow all origins
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }

    // In production, allow specific origins
    const allowedOrigins = [
      'http://localhost:3000', // React Native dev
      'http://localhost:19006', // Expo web
      'http://localhost:8081', // React Native Metro
      process.env.FRONTEND_URL || '', // Production frontend
    ].filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow cookies
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

/**
 * Rate Limiting
 * Prevents abuse and DDoS attacks
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  skip: (req) => {
    // Skip rate limiting for health check endpoint
    return req.path === '/health';
  },
});

// Apply rate limiting to all API routes
app.use('/api/', limiter);

/**
 * Stricter rate limiting for authentication routes
 * Prevents brute force attacks
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit to 5 login attempts per 15 minutes
  message: 'Too many login attempts, please try again after 15 minutes.',
  skipSuccessfulRequests: true, // Don't count successful requests
});

// ==================== BODY PARSING MIDDLEWARE ====================

/**
 * JSON Parser
 * Parses incoming JSON payloads
 * Limit: 50MB (for image uploads via base64)
 */
app.use(express.json({ limit: '50mb' }));

/**
 * URL-encoded Parser
 * Parses URL-encoded data (form submissions)
 */
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

/**
 * Cookie Parser
 * Parses cookies from request headers
 */
app.use(cookieParser());

// ==================== SECURITY & SANITIZATION ====================

/**
 * MongoDB Sanitization
 * Prevents NoSQL injection attacks
 * Removes $ and . from user input
 */
app.use(mongoSanitize());

/**
 * Compression
 * Compresses response bodies for better performance
 */
app.use(compression());

// ==================== REQUEST LOGGING ====================

/**
 * Request Logger Middleware
 * Logs all incoming requests
 */
app.use((req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  // Log when response finishes
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logMessage = `${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms - ${req.ip}`;

    // Log based on status code
    if (res.statusCode >= 500) {
      console.error(`❌ ${logMessage}`);
    } else if (res.statusCode >= 400) {
      console.warn(`⚠️  ${logMessage}`);
    } else {
      console.log(`✅ ${logMessage}`);
    }
  });

  next();
});

// ==================== HEALTH CHECK ENDPOINT ====================

/**
 * Health Check
 * Simple endpoint to check if server is running
 */
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ==================== API ROUTES ====================

const API_VERSION = '/api/v1';

/**
 * Mount all routes with API version prefix
 */
app.use(`${API_VERSION}/auth`, authLimiter, authRoutes); // Auth routes with stricter rate limiting
app.use(`${API_VERSION}/users`, userRoutes);
app.use(`${API_VERSION}/admin`, adminRoutes);
app.use(`${API_VERSION}/coupons`, couponRoutes);
app.use(`${API_VERSION}/darshan`, darshanRoutes);
app.use(`${API_VERSION}/events`, eventRoutes);
app.use(`${API_VERSION}/festivals`, festivalRoutes);
app.use(`${API_VERSION}/gita`, gitaRoutes);
app.use(`${API_VERSION}/lectures`, lectureRoutes);
app.use(`${API_VERSION}/books`, bookRoutes);
app.use(`${API_VERSION}/sankirtan`, sankirtanRoutes);

/**
 * Welcome Route
 * Basic route for API root
 */
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to ISKCON Bhopal API',
    version: '1.0.0',
    documentation: `${req.protocol}://${req.get('host')}${API_VERSION}/docs`,
    endpoints: {
      health: '/health',
      auth: `${API_VERSION}/auth`,
      users: `${API_VERSION}/users`,
      admin: `${API_VERSION}/admin`,
      coupons: `${API_VERSION}/coupons`,
      darshan: `${API_VERSION}/darshan`,
      events: `${API_VERSION}/events`,
      festivals: `${API_VERSION}/festivals`,
      gita: `${API_VERSION}/gita`,
      lectures: `${API_VERSION}/lectures`,
      books: `${API_VERSION}/books`,
      sankirtan: `${API_VERSION}/sankirtan`,
    },
  });
});

// ==================== ERROR HANDLING ====================

/**
 * 404 Handler
 * Catches all undefined routes
 */
app.all('*', (req: Request, res: Response, next: NextFunction) => {
  next(
    new AppError(
      `Cannot find ${req.originalUrl} on this server. Please check the API documentation.`,
      404
    )
  );
});

/**
 * Global Error Handler
 * Catches all errors and sends appropriate response
 */
app.use(errorHandler);

// ==================== GRACEFUL SHUTDOWN HANDLERS ====================

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  console.error('❌ UNHANDLED REJECTION! 💥 Shutting down...');
  console.error('Reason:', reason);
  console.error('Promise:', promise);
  // In production, you might want to restart the process
  // process.exit(1);
});

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error: Error) => {
  console.error('❌ UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error('Error:', error.name, error.message);
  console.error('Stack:', error.stack);
  // Exit process
  process.exit(1);
});

/**
 * Handle SIGTERM signal (graceful shutdown)
 */
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM RECEIVED. Shutting down gracefully...');
  // Close server and database connections
  process.exit(0);
});

/**
 * Handle SIGINT signal (Ctrl+C)
 */
process.on('SIGINT', () => {
  console.log('\n👋 SIGINT RECEIVED. Shutting down gracefully...');
  process.exit(0);
});

// ==================== EXPORT APP ====================

export default app;