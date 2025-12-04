/**
 * Application Constants
 * Centralized constants for the ISKCON Bhopal backend
 */

// ======================
// APP CONFIGURATION
// ======================

export const APP_NAME = 'ISKCON Bhopal';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Official mobile app for ISKCON Bhopal';

// ======================
// SERVER CONFIGURATION
// ======================

export const DEFAULT_PORT = 5000;
export const API_PREFIX = '/api';
export const API_VERSION = 'v1';

// ======================
// AUTHENTICATION
// ======================

export const JWT_EXPIRES_IN = '7d'; // 7 days
export const REFRESH_TOKEN_EXPIRES_IN = '30d'; // 30 days
export const OTP_EXPIRY_MINUTES = 10;
export const OTP_LENGTH = 6;
export const PASSWORD_MIN_LENGTH = 6;

// ======================
// TEMPLE LOCATION
// ======================

export const TEMPLE_LOCATION = {
  latitude: 23.2599,
  longitude: 77.4126,
  name: 'ISKCON Bhopal',
  address: {
    line1: 'Hare Krishna Land, Gram Chuna Bhatti',
    line2: 'Kolar Road',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    pincode: '462042',
    country: 'India',
  },
  contact: {
    phone: '+91 755-4274411',
    email: 'info@iskonbhopal.com',
    website: 'https://iskonbhopal.com',
  },
};

export const GEOFENCE_RADIUS_METERS = 150;

// ======================
// COUPON CONFIGURATION
// ======================

export const COUPON_CODE_PREFIX = 'ISK';
export const COUPON_CODE_LENGTH = 17; // ISK-ABC123-XYZ789
export const MAX_COUPONS_PER_USER_PER_FESTIVAL = 1;
export const COUPON_QR_CODE_SIZE = 400; // pixels

// ======================
// PAGINATION
// ======================

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

// ======================
// FILE UPLOAD
// ======================

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_PROFILE_PICTURE_SIZE = 2 * 1024 * 1024; // 2MB
export const MAX_DARSHAN_IMAGES = 30;
export const MIN_DARSHAN_IMAGES = 10;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
export const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

// ======================
// USER ROLES
// ======================

export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
  SUB_ADMIN: 'sub_admin',
} as const;

// ======================
// ADMIN ROLES
// ======================

export const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  SUB_ADMIN: 'sub_admin',
} as const;

// ======================
// COUPON STATUS
// ======================

export const COUPON_STATUS = {
  ACTIVE: 'active',
  USED: 'used',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
} as const;

// ======================
// EVENT STATUS
// ======================

export const EVENT_STATUS = {
  SCHEDULED: 'scheduled',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  POSTPONED: 'postponed',
} as const;

// ======================
// SANKIRTAN REQUEST STATUS
// ======================

export const SANKIRTAN_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  ASSIGNED: 'assigned',
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  RESCHEDULED: 'rescheduled',
} as const;

// ======================
// PAYMENT STATUS
// ======================

export const PAYMENT_STATUS = {
  CREATED: 'created',
  AUTHORIZED: 'authorized',
  CAPTURED: 'captured',
  REFUNDED: 'refunded',
  FAILED: 'failed',
} as const;

// ======================
// DARSHAN TYPES
// ======================

export const DARSHAN_TYPES = {
  MANGALA_ARATI: 'mangala_arati',
  SRINGAR_ARATI: 'sringar_arati',
  RAJ_BHOG_ARATI: 'raj_bhog_arati',
  UTHAPAN_ARATI: 'uthapan_arati',
  GAUR_ARATI: 'gaur_arati',
  SHAYAN_ARATI: 'shayan_arati',
  FESTIVAL_DARSHAN: 'festival_darshan',
  SPECIAL_DARSHAN: 'special_darshan',
} as const;

export const DARSHAN_TIMES = {
  [DARSHAN_TYPES.MANGALA_ARATI]: '4:30 AM',
  [DARSHAN_TYPES.SRINGAR_ARATI]: '7:15 AM',
  [DARSHAN_TYPES.RAJ_BHOG_ARATI]: '12:30 PM',
  [DARSHAN_TYPES.UTHAPAN_ARATI]: '4:30 PM',
  [DARSHAN_TYPES.GAUR_ARATI]: '7:00 PM',
  [DARSHAN_TYPES.SHAYAN_ARATI]: '8:30 PM',
};

// ======================
// EVENT TYPES
// ======================

export const EVENT_TYPES = {
  SUNDAY_PROGRAM: 'sunday_program',
  SATURDAY_YOUTH: 'saturday_youth',
  EKADASHI: 'ekadashi',
  GUEST_LECTURE: 'guest_lecture',
  BHAGAVATAM_CLASS: 'bhagavatam_class',
  BHAGAVAD_GITA_CLASS: 'bhagavad_gita_class',
  KIRTAN_NIGHT: 'kirtan_night',
  HARINAM_SANKIRTAN: 'harinam_sankirtan',
  PRASADAM_DISTRIBUTION: 'prasadam_distribution',
  TEMPLE_TOUR: 'temple_tour',
  WORKSHOP: 'workshop',
  RETREAT: 'retreat',
  SPECIAL_PROGRAM: 'special_program',
} as const;

// ======================
// LECTURE TYPES
// ======================

export const LECTURE_TYPES = {
  BHAGAVATAM: 'bhagavatam',
  BHAGAVAD_GITA: 'bhagavad_gita',
  CAITANYA_CARITAMRITA: 'caitanya_caritamrita',
  NECTAR_OF_DEVOTION: 'nectar_of_devotion',
  NECTAR_OF_INSTRUCTION: 'nectar_of_instruction',
  FESTIVAL: 'festival',
  GUEST_LECTURE: 'guest_lecture',
  SEMINAR: 'seminar',
  KIRTAN: 'kirtan',
  YOUTH_PROGRAM: 'youth_program',
  SUNDAY_FEAST: 'sunday_feast',
  OTHER: 'other',
} as const;

// ======================
// BOOK CATEGORIES
// ======================

export const BOOK_CATEGORIES = {
  PHILOSOPHY: 'philosophy',
  BIOGRAPHY: 'biography',
  SCRIPTURAL: 'scriptural',
  DEVOTIONAL: 'devotional',
  CHILDREN: 'children',
  SELF_HELP: 'self_help',
  HISTORY: 'history',
  COOKING: 'cooking',
  OTHER: 'other',
} as const;

// ======================
// BOOK AUTHORS
// ======================

export const BOOK_AUTHORS = {
  SRILA_PRABHUPADA: 'srila_prabhupada',
  BHAKTI_VIKAS_SWAMI: 'bhakti_vikas_swami',
  OTHER: 'other',
} as const;

// ======================
// BOOK FORMATS
// ======================

export const BOOK_FORMATS = {
  HARDCOVER: 'hardcover',
  PAPERBACK: 'paperback',
  EBOOK: 'ebook',
  PDF: 'pdf',
  AUDIOBOOK: 'audiobook',
} as const;

// ======================
// LANGUAGES
// ======================

export const LANGUAGES = {
  ENGLISH: 'english',
  HINDI: 'hindi',
  BENGALI: 'bengali',
  SANSKRIT: 'sanskrit',
  MIXED: 'mixed',
} as const;

// ======================
// CURRENCY
// ======================

export const CURRENCY = {
  INR: 'INR',
  USD: 'USD',
} as const;

export const CURRENCY_SYMBOLS = {
  [CURRENCY.INR]: '₹',
  [CURRENCY.USD]: '$',
};

// ======================
// GITA THEMES
// ======================

export const GITA_THEMES = {
  KARMA: 'karma',
  BHAKTI: 'bhakti',
  JNANA: 'jnana',
  DHARMA: 'dharma',
  YOGA: 'yoga',
  ATMAN: 'atman',
  BRAHMAN: 'brahman',
  KRISHNA: 'krishna',
  SURRENDER: 'surrender',
  MEDITATION: 'meditation',
  DETACHMENT: 'detachment',
} as const;

// ======================
// NOTIFICATION TOPICS
// ======================

export const NOTIFICATION_TOPICS = {
  ALL_USERS: 'all_users',
  DAILY_VERSE: 'daily_verse',
  NEW_DARSHAN: 'new_darshan',
  EVENTS: 'events',
  FESTIVALS: 'festivals',
} as const;

// ======================
// NOTIFICATION TYPES
// ======================

export const NOTIFICATION_TYPES = {
  DARSHAN: 'darshan',
  LECTURE: 'lecture',
  EVENT: 'event',
  COUPON: 'coupon',
  SANKIRTAN: 'sankirtan',
  FESTIVAL: 'festival',
  VERSE: 'verse',
  GENERAL: 'general',
} as const;

// ======================
// SMS TEMPLATES
// ======================

export const SMS_MAX_LENGTH = 160;

// ======================
// EMAIL TEMPLATES
// ======================

export const EMAIL_FROM_NAME = 'ISKCON Bhopal';
export const EMAIL_REPLY_TO = 'noreply@iskonbhopal.com';

// ======================
// QR CODE SETTINGS
// ======================

export const QR_CODE_COLORS = {
  COUPON: '#FF6B35', // ISKCON orange
  EVENT: '#007BFF',  // Blue
  PAYMENT: '#28A745', // Green
  UPI: '#6C63FF',    // Purple
};

export const QR_ERROR_CORRECTION = {
  LOW: 'L',
  MEDIUM: 'M',
  QUARTILE: 'Q',
  HIGH: 'H',
} as const;

// ======================
// DATE FORMATS
// ======================

export const DATE_FORMAT = 'DD/MM/YYYY';
export const DATE_TIME_FORMAT = 'DD/MM/YYYY HH:mm';
export const TIME_FORMAT = 'HH:mm';
export const ISO_DATE_FORMAT = 'YYYY-MM-DD';

// ======================
// PRIORITY LEVELS
// ======================

export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
} as const;

// ======================
// RECURRENCE PATTERNS
// ======================

export const RECURRENCE_PATTERNS = {
  NONE: 'none',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  BIWEEKLY: 'biweekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
} as const;

// ======================
// GENDER OPTIONS
// ======================

export const GENDER = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
} as const;

// ======================
// HTTP STATUS CODES
// ======================

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// ======================
// VALIDATION PATTERNS
// ======================

export const VALIDATION_PATTERNS = {
  MOBILE_NUMBER: /^[6-9]\d{9}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PINCODE: /^\d{6}$/,
  COUPON_CODE: /^ISK-[A-Z0-9]{6}-[A-Z0-9]{8}$/,
  VERSE_ID: /^BG_\d{1,2}\.\d{1,3}$/,
  YOUTUBE_VIDEO_ID: /^[A-Za-z0-9_-]{11}$/,
  URL_SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  TIME_HH_MM: /^([01]\d|2[0-3]):([0-5]\d)$/,
} as const;

// ======================
// CACHE DURATIONS (seconds)
// ======================

export const CACHE_DURATION = {
  ONE_MINUTE: 60,
  FIVE_MINUTES: 300,
  TEN_MINUTES: 600,
  THIRTY_MINUTES: 1800,
  ONE_HOUR: 3600,
  ONE_DAY: 86400,
  ONE_WEEK: 604800,
} as const;

// ======================
// RATE LIMITING
// ======================

export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100, // Max requests per window
  OTP_REQUESTS: 5, // Max OTP requests per window
  LOGIN_ATTEMPTS: 5, // Max login attempts per window
} as const;

// ======================
// BHAGAVAD GITA
// ======================

export const TOTAL_GITA_CHAPTERS = 18;
export const TOTAL_GITA_VERSES = 700;

export const GITA_CHAPTER_VERSES = {
  1: 47,
  2: 72,
  3: 43,
  4: 42,
  5: 29,
  6: 47,
  7: 30,
  8: 28,
  9: 34,
  10: 42,
  11: 55,
  12: 20,
  13: 35,
  14: 27,
  15: 20,
  16: 24,
  17: 28,
  18: 78,
};

// ======================
// ERROR MESSAGES
// ======================

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'Access denied',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Validation failed',
  INTERNAL_ERROR: 'Internal server error',
  INVALID_CREDENTIALS: 'Invalid credentials',
  INVALID_TOKEN: 'Invalid or expired token',
  DUPLICATE_ENTRY: 'Resource already exists',
  GEOFENCE_ERROR: 'You must be at the temple to perform this action',
  COUPON_LIMIT_EXCEEDED: 'Coupon generation limit exceeded',
  COUPON_ALREADY_USED: 'Coupon has already been used',
  COUPON_EXPIRED: 'Coupon has expired',
  INVALID_OTP: 'Invalid OTP',
  OTP_EXPIRED: 'OTP has expired',
  FILE_TOO_LARGE: 'File size exceeds maximum limit',
  INVALID_FILE_TYPE: 'Invalid file type',
} as const;

// ======================
// SUCCESS MESSAGES
// ======================

export const SUCCESS_MESSAGES = {
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  OTP_SENT: 'OTP sent successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  REGISTRATION_SUCCESS: 'Registration successful',
  PASSWORD_CHANGED: 'Password changed successfully',
  COUPON_GENERATED: 'Coupon generated successfully',
  COUPON_SCANNED: 'Coupon scanned successfully',
  PAYMENT_SUCCESS: 'Payment successful',
  EMAIL_SENT: 'Email sent successfully',
  SMS_SENT: 'SMS sent successfully',
} as const;

// ======================
// EXPORT ALL
// ======================

export default {
  APP_NAME,
  APP_VERSION,
  APP_DESCRIPTION,
  DEFAULT_PORT,
  API_PREFIX,
  API_VERSION,
  JWT_EXPIRES_IN,
  REFRESH_TOKEN_EXPIRES_IN,
  OTP_EXPIRY_MINUTES,
  OTP_LENGTH,
  PASSWORD_MIN_LENGTH,
  TEMPLE_LOCATION,
  GEOFENCE_RADIUS_METERS,
  COUPON_CODE_PREFIX,
  COUPON_CODE_LENGTH,
  MAX_COUPONS_PER_USER_PER_FESTIVAL,
  COUPON_QR_CODE_SIZE,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  MAX_FILE_SIZE,
  MAX_PROFILE_PICTURE_SIZE,
  MAX_DARSHAN_IMAGES,
  MIN_DARSHAN_IMAGES,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOCUMENT_TYPES,
  USER_ROLES,
  ADMIN_ROLES,
  COUPON_STATUS,
  EVENT_STATUS,
  SANKIRTAN_STATUS,
  PAYMENT_STATUS,
  DARSHAN_TYPES,
  DARSHAN_TIMES,
  EVENT_TYPES,
  LECTURE_TYPES,
  BOOK_CATEGORIES,
  BOOK_AUTHORS,
  BOOK_FORMATS,
  LANGUAGES,
  CURRENCY,
  CURRENCY_SYMBOLS,
  GITA_THEMES,
  NOTIFICATION_TOPICS,
  NOTIFICATION_TYPES,
  SMS_MAX_LENGTH,
  EMAIL_FROM_NAME,
  EMAIL_REPLY_TO,
  QR_CODE_COLORS,
  QR_ERROR_CORRECTION,
  DATE_FORMAT,
  DATE_TIME_FORMAT,
  TIME_FORMAT,
  ISO_DATE_FORMAT,
  PRIORITY_LEVELS,
  RECURRENCE_PATTERNS,
  GENDER,
  HTTP_STATUS,
  VALIDATION_PATTERNS,
  CACHE_DURATION,
  RATE_LIMIT,
  TOTAL_GITA_CHAPTERS,
  TOTAL_GITA_VERSES,
  GITA_CHAPTER_VERSES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Import specific constants:
 *    import { TEMPLE_LOCATION, GEOFENCE_RADIUS_METERS } from '../utils/constants';
 *    
 *    const distance = calculateDistance(userLocation, TEMPLE_LOCATION);
 * 
 * 2. Use status constants:
 *    import { COUPON_STATUS } from '../utils/constants';
 *    
 *    coupon.status = COUPON_STATUS.USED;
 * 
 * 3. Use validation patterns:
 *    import { VALIDATION_PATTERNS } from '../utils/constants';
 *    
 *    if (!VALIDATION_PATTERNS.MOBILE_NUMBER.test(mobileNumber)) {
 *      throw new Error('Invalid mobile number');
 *    }
 * 
 * 4. Use error messages:
 *    import { ERROR_MESSAGES } from '../utils/constants';
 *    
 *    throw new AppError(ERROR_MESSAGES.UNAUTHORIZED, 401);
 * 
 * 5. Use HTTP status codes:
 *    import { HTTP_STATUS } from '../utils/constants';
 *    
 *    res.status(HTTP_STATUS.CREATED).json({ success: true });
 * 
 * 6. Use darshan types:
 *    import { DARSHAN_TYPES, DARSHAN_TIMES } from '../utils/constants';
 *    
 *    const time = DARSHAN_TIMES[DARSHAN_TYPES.MANGALA_ARATI]; // "4:30 AM"
 */