import express from 'express';
import {
  sendOTPToMobile,
  verifyOTP,
  completeProfile,
  googleSignIn,
  loginWithPassword,
  adminLogin,
  refreshAccessToken,
  logout,
  getCurrentUser,
  updateFCMToken
} from '../controllers/authController';
import { auth } from '../middleware/auth';
import { validateRequest } from '../middleware/validator';
import { body, param } from 'express-validator';

const router = express.Router();

/**
 * Authentication Routes
 * Handles user and admin authentication
 */

// ==================== USER AUTHENTICATION ====================

/**
 * @route   POST /api/auth/send-otp
 * @desc    Send OTP to mobile number
 * @access  Public
 */
router.post(
  '/send-otp',
  [
    body('mobileNumber')
      .trim()
      .matches(/^[0-9]{10}$/)
      .withMessage('Mobile number must be 10 digits'),
    body('countryCode')
      .optional()
      .trim()
      .matches(/^\+[0-9]{1,4}$/)
      .withMessage('Invalid country code format'),
    validateRequest
  ],
  sendOTPToMobile
);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP and login/register
 * @access  Public
 */
router.post(
  '/verify-otp',
  [
    body('mobileNumber')
      .trim()
      .matches(/^[0-9]{10}$/)
      .withMessage('Mobile number must be 10 digits'),
    body('otp')
      .trim()
      .matches(/^[0-9]{6}$/)
      .withMessage('OTP must be 6 digits'),
    validateRequest
  ],
  verifyOTP
);

/**
 * @route   POST /api/auth/complete-profile
 * @desc    Complete user profile after registration
 * @access  Private (User)
 */
router.post(
  '/complete-profile',
  auth,
  [
    body('fullName')
      .trim()
      .notEmpty()
      .withMessage('Full name is required')
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters'),
    body('dateOfBirth')
      .optional()
      .isISO8601()
      .withMessage('Invalid date format')
      .custom((value) => {
        const birthDate = new Date(value);
        const age = (Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
        if (age < 10 || age > 120) {
          throw new Error('Age must be between 10 and 120 years');
        }
        return true;
      }),
    body('gender')
      .optional()
      .isIn(['male', 'female', 'other'])
      .withMessage('Gender must be male, female, or other'),
    body('occupation')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Occupation must be less than 100 characters'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Invalid email format')
      .normalizeEmail(),
    body('password')
      .optional()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('address.line1')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Address line 1 must be less than 200 characters'),
    body('address.line2')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Address line 2 must be less than 200 characters'),
    body('address.line3')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Address line 3 must be less than 200 characters'),
    body('address.line4')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Address line 4 must be less than 200 characters'),
    body('address.city')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('City is required if address is provided'),
    body('address.state')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('State is required if address is provided'),
    body('address.pincode')
      .optional()
      .trim()
      .matches(/^[0-9]{6}$/)
      .withMessage('Pincode must be 6 digits'),
    validateRequest
  ],
  completeProfile
);

/**
 * @route   POST /api/auth/google
 * @desc    Google OAuth sign in
 * @access  Public
 */
router.post(
  '/google',
  [
    body('idToken')
      .trim()
      .notEmpty()
      .withMessage('Google ID token is required'),
    validateRequest
  ],
  googleSignIn
);

/**
 * @route   POST /api/auth/login
 * @desc    Login with mobile/email and password
 * @access  Public
 */
router.post(
  '/login',
  [
    body('identifier')
      .trim()
      .notEmpty()
      .withMessage('Mobile number or email is required'),
    body('password')
      .trim()
      .notEmpty()
      .withMessage('Password is required'),
    validateRequest
  ],
  loginWithPassword
);

// ==================== ADMIN AUTHENTICATION ====================

/**
 * @route   POST /api/auth/admin/login
 * @desc    Admin login with email and password
 * @access  Public
 */
router.post(
  '/admin/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('password')
      .trim()
      .notEmpty()
      .withMessage('Password is required'),
    validateRequest
  ],
  adminLogin
);

// ==================== TOKEN MANAGEMENT ====================

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token using refresh token
 * @access  Public
 */
router.post(
  '/refresh-token',
  [
    body('refreshToken')
      .trim()
      .notEmpty()
      .withMessage('Refresh token is required'),
    validateRequest
  ],
  refreshAccessToken
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user/admin (invalidate tokens)
 * @access  Private
 */
router.post(
  '/logout',
  auth,
  logout
);

// ==================== USER INFO ====================

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged in user/admin
 * @access  Private
 */
router.get(
  '/me',
  auth,
  getCurrentUser
);

/**
 * @route   PUT /api/auth/fcm-token
 * @desc    Update FCM token for push notifications
 * @access  Private
 */
router.put(
  '/fcm-token',
  auth,
  [
    body('fcmToken')
      .trim()
      .notEmpty()
      .withMessage('FCM token is required'),
    validateRequest
  ],
  updateFCMToken
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * User Authentication:
 * - POST   /api/auth/send-otp           - Send OTP to mobile
 * - POST   /api/auth/verify-otp         - Verify OTP & login
 * - POST   /api/auth/complete-profile   - Complete profile (new user)
 * - POST   /api/auth/google             - Google OAuth login
 * - POST   /api/auth/login              - Password login
 * 
 * Admin Authentication:
 * - POST   /api/auth/admin/login        - Admin login
 * 
 * Token Management:
 * - POST   /api/auth/refresh-token      - Refresh access token
 * - POST   /api/auth/logout             - Logout
 * 
 * User Info:
 * - GET    /api/auth/me                 - Get current user
 * - PUT    /api/auth/fcm-token          - Update FCM token
 * 
 * 
 * Authentication Flow:
 * 
 * 1. Mobile OTP Flow:
 *    send-otp → verify-otp → (if new user) complete-profile
 * 
 * 2. Google OAuth Flow:
 *    google → (if new user) complete-profile
 * 
 * 3. Password Login Flow:
 *    login → authenticated
 * 
 * 4. Admin Flow:
 *    admin/login → authenticated
 * 
 * 
 * Response Format:
 * 
 * Success:
 * {
 *   "success": true,
 *   "message": "...",
 *   "data": {
 *     "user": {...},
 *     "token": "jwt_token",
 *     "refreshToken": "refresh_token"
 *   }
 * }
 * 
 * Error:
 * {
 *   "success": false,
 *   "message": "Error message",
 *   "errors": [...]
 * }
 */