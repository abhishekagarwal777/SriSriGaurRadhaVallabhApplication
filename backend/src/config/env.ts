import dotenv from 'dotenv';
import path from 'path';

/**
 * Environment Configuration for ISKCON Bhopal Backend
 * Centralized configuration management with validation
 */

dotenv.config({ path: path.join(__dirname, '../../.env') });

const validateEnvVariables = (): void => {
  const requiredEnvVars = ['NODE_ENV', 'PORT', 'MONGODB_URI', 'JWT_SECRET'];

  const missingVars = requiredEnvVars.filter((v) => !process.env[v]);

  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:', missingVars);
    throw new Error('Missing required environment variables');
  }

  console.log('✅ All required environment variables are set');
};

/**
 * ✅ Corrected Interface
 */
export interface EnvConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  APP_NAME: string;
  API_VERSION: string;

  MONGODB_URI: string;
  DB_NAME: string;

  JWT_SECRET: string;
  JWT_EXPIRE: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRE: string;

  jwt: {
    secret: string;
    expiresIn: string;
    refreshSecret: string;
    refreshExpiresIn: string;
  };

  TEMPLE_LATITUDE: number;
  TEMPLE_LONGITUDE: number;
  TEMPLE_RADIUS_METERS: number;

  TWILIO_ACCOUNT_SID: string;
  TWILIO_AUTH_TOKEN: string;
  TWILIO_PHONE_NUMBER: string;
  TWILIO_VERIFY_SERVICE_SID: string;

  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER: string;
  SMTP_PASS: string;
  SMTP_FROM_EMAIL: string;
  SMTP_FROM_NAME: string;

  FIREBASE_PROJECT_ID: string;
  FIREBASE_PRIVATE_KEY: string;
  FIREBASE_CLIENT_EMAIL: string;
  FIREBASE_STORAGE_BUCKET: string;
  FIREBASE_DATABASE_URL: string;

  RAZORPAY_KEY_ID: string;
  RAZORPAY_KEY_SECRET: string;
  RAZORPAY_WEBHOOK_SECRET: string;

  FRONTEND_URL: string;
  ALLOWED_ORIGINS: string[];

  MAX_FILE_SIZE: number;
  UPLOAD_PATH: string;
  ALLOWED_IMAGE_TYPES: string[];

  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;

  SESSION_SECRET: string;
  SESSION_EXPIRE: number;

  OTP_EXPIRY_MINUTES: number;
  OTP_LENGTH: number;
  MAX_OTP_ATTEMPTS: number;

  COUPON_EXPIRY_HOURS: number;
  MAX_COUPONS_PER_USER_PER_EVENT: number;

  SUPER_ADMIN_EMAIL: string;
  SUPER_ADMIN_PASSWORD: string;

  LOG_LEVEL: 'error' | 'warn' | 'info' | 'debug';
  ENABLE_REQUEST_LOGGING: boolean;

  BCRYPT_ROUNDS: number;
  ENABLE_CORS: boolean;
  ENABLE_RATE_LIMITING: boolean;
}

/**
 * ✅ Corrected config object
 */
const config: EnvConfig = {
  NODE_ENV: (process.env.NODE_ENV as EnvConfig['NODE_ENV']) || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  APP_NAME: process.env.APP_NAME || 'ISKCON Bhopal API',
  API_VERSION: process.env.API_VERSION || 'v1',

  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/iskcon-bhopal',
  DB_NAME: process.env.DB_NAME || 'iskcon-bhopal',

  JWT_SECRET: process.env.JWT_SECRET || 'change_this_secret_in_production',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'change_this_refresh_secret',
  JWT_REFRESH_EXPIRE: process.env.JWT_REFRESH_EXPIRE || '30d',

  jwt: {
    secret: process.env.JWT_SECRET || 'change_this_secret_in_production',
    expiresIn: process.env.JWT_EXPIRE || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'change_this_refresh_secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
  },

  TEMPLE_LATITUDE: parseFloat(process.env.TEMPLE_LATITUDE || '23.2599'),
  TEMPLE_LONGITUDE: parseFloat(process.env.TEMPLE_LONGITUDE || '77.4126'),
  TEMPLE_RADIUS_METERS: parseInt(process.env.TEMPLE_RADIUS_METERS || '150', 10),

  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID || '',
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN || '',
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER || '',
  TWILIO_VERIFY_SERVICE_SID: process.env.TWILIO_VERIFY_SERVICE_SID || '',

  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM_EMAIL: process.env.SMTP_FROM_EMAIL || 'noreply@iskconbhopal.com',
  SMTP_FROM_NAME: process.env.SMTP_FROM_NAME || 'ISKCON Bhopal',

  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || '',
  FIREBASE_PRIVATE_KEY: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || '',
  FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET || '',
  FIREBASE_DATABASE_URL: process.env.FIREBASE_DATABASE_URL || '',

  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || '',

  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'],

  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
  UPLOAD_PATH: process.env.UPLOAD_PATH || './uploads',
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),

  SESSION_SECRET: process.env.SESSION_SECRET || 'change_this_session_secret',
  SESSION_EXPIRE: parseInt(process.env.SESSION_EXPIRE || '86400000', 10),

  OTP_EXPIRY_MINUTES: parseInt(process.env.OTP_EXPIRY_MINUTES || '10', 10),
  OTP_LENGTH: parseInt(process.env.OTP_LENGTH || '6', 10),
  MAX_OTP_ATTEMPTS: parseInt(process.env.MAX_OTP_ATTEMPTS || '3', 10),

  COUPON_EXPIRY_HOURS: parseInt(process.env.COUPON_EXPIRY_HOURS || '24', 10),
  MAX_COUPONS_PER_USER_PER_EVENT: parseInt(process.env.MAX_COUPONS_PER_USER_PER_EVENT || '1', 10),

  SUPER_ADMIN_EMAIL: process.env.SUPER_ADMIN_EMAIL || 'admin@iskconbhopal.com',
  SUPER_ADMIN_PASSWORD: process.env.SUPER_ADMIN_PASSWORD || 'Admin@123456',

  LOG_LEVEL: (process.env.LOG_LEVEL as EnvConfig['LOG_LEVEL']) || 'info',
  ENABLE_REQUEST_LOGGING: process.env.ENABLE_REQUEST_LOGGING === 'true',

  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  ENABLE_CORS: process.env.ENABLE_CORS !== 'false',
  ENABLE_RATE_LIMITING: process.env.ENABLE_RATE_LIMITING !== 'false',
};

try {
  validateEnvVariables();
} catch (err) {
  console.error('❌ Env validation failed', err);
  process.exit(1);
}

export default config;
