import express from 'express';
import {
  getAvailableFestivals,
  generateCoupon,
  getMyCoupons,
  getActiveCoupons,
  getCouponDetails,
  cancelCoupon,
  validateCoupon,
  getUserCouponStats,
  getFestivalCouponStats
} from '../controllers/couponController';
import { auth } from '../middleware/auth';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Coupon Routes
 * Handles prasadam coupon generation and management
 */

// ==================== PUBLIC/PRIVATE ROUTES ====================

/**
 * @route   GET /api/coupons/festivals/available
 * @desc    Get festivals with open coupon generation
 * @access  Private (User)
 */
router.get(
  '/festivals/available',
  auth,
  getAvailableFestivals
);

/**
 * @route   POST /api/coupons/generate
 * @desc    Generate new coupon with geofencing
 * @access  Private (User)
 */
router.post(
  '/generate',
  auth,
  [
    body('festivalId')
      .isMongoId()
      .withMessage('Valid festival ID is required'),
    body('latitude')
      .isFloat({ min: -90, max: 90 })
      .withMessage('Valid latitude is required (between -90 and 90)'),
    body('longitude')
      .isFloat({ min: -180, max: 180 })
      .withMessage('Valid longitude is required (between -180 and 180)'),
    body('paymentId')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Payment ID cannot be empty if provided'),
    validateRequest
  ],
  generateCoupon
);

/**
 * @route   GET /api/coupons/my-coupons
 * @desc    Get user's all coupons
 * @access  Private (User)
 */
router.get(
  '/my-coupons',
  auth,
  [
    query('status')
      .optional()
      .isIn(['active', 'used', 'expired', 'cancelled', 'invalid'])
      .withMessage('Invalid status'),
    query('festivalId')
      .optional()
      .isMongoId()
      .withMessage('Invalid festival ID'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  getMyCoupons
);

/**
 * @route   GET /api/coupons/active
 * @desc    Get user's active coupons only
 * @access  Private (User)
 */
router.get(
  '/active',
  auth,
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  getActiveCoupons
);

/**
 * @route   GET /api/coupons/:id
 * @desc    Get specific coupon details
 * @access  Private (User - own coupons only)
 */
router.get(
  '/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid coupon ID'),
    validateRequest
  ],
  getCouponDetails
);

/**
 * @route   PUT /api/coupons/:id/cancel
 * @desc    Cancel unused coupon
 * @access  Private (User - own coupons only)
 */
router.put(
  '/:id/cancel',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid coupon ID'),
    body('reason')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Reason must be less than 500 characters'),
    validateRequest
  ],
  cancelCoupon
);

/**
 * @route   POST /api/coupons/validate
 * @desc    Validate coupon before scanning (pre-check)
 * @access  Private (User)
 */
router.post(
  '/validate',
  auth,
  [
    body('couponCode')
      .trim()
      .notEmpty()
      .withMessage('Coupon code is required')
      .matches(/^ISK-[A-Z0-9]{6}-[A-Z0-9]{8}$/)
      .withMessage('Invalid coupon code format'),
    validateRequest
  ],
  validateCoupon
);

/**
 * @route   GET /api/coupons/statistics
 * @desc    Get user's coupon statistics
 * @access  Private (User)
 */
router.get(
  '/statistics',
  auth,
  getUserCouponStats
);

/**
 * @route   GET /api/coupons/festivals/:id/statistics
 * @desc    Get festival-specific coupon statistics
 * @access  Private (User)
 */
router.get(
  '/festivals/:id/statistics',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid festival ID'),
    validateRequest
  ],
  getFestivalCouponStats
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Festival & Generation:
 * - GET    /api/coupons/festivals/available    - Get festivals with open generation
 * - POST   /api/coupons/generate               - Generate new coupon (with geofencing)
 * 
 * My Coupons:
 * - GET    /api/coupons/my-coupons             - Get all user coupons
 * - GET    /api/coupons/active                 - Get only active coupons
 * - GET    /api/coupons/:id                    - Get specific coupon
 * 
 * Coupon Management:
 * - PUT    /api/coupons/:id/cancel             - Cancel coupon
 * - POST   /api/coupons/validate               - Validate coupon
 * 
 * Statistics:
 * - GET    /api/coupons/statistics             - User's coupon stats
 * - GET    /api/coupons/festivals/:id/statistics - Festival coupon stats
 * 
 * 
 * Coupon Generation Flow:
 * 
 * 1. User checks available festivals:
 *    GET /api/coupons/festivals/available
 *    Response: [{ festival, canGenerate, canGenerateFree, remainingCoupons }]
 * 
 * 2. User generates coupon:
 *    POST /api/coupons/generate
 *    Body: { festivalId, latitude, longitude, paymentId? }
 *    
 *    Validations:
 *    - User must be within 150m of temple (geofencing)
 *    - Profile must be complete
 *    - User hasn't exceeded limit for this festival
 *    - Coupons are still available
 *    - Within generation time window
 *    - Payment required if past free deadline
 * 
 * 3. User views coupon:
 *    GET /api/coupons/:id
 *    Response: { coupon with QR code data }
 * 
 * 4. Admin scans at prasadam counter:
 *    POST /api/admin/coupons/scan (in adminRoutes)
 * 
 * 
 * Geofencing Logic:
 * 
 * - Temple Location: 23.2599°N, 77.4126°E (ISKCON Bhopal)
 * - Required Radius: 150 meters
 * - Uses Haversine formula to calculate distance
 * - User's GPS coordinates are captured and validated
 * - Both generation and scan locations are stored
 * 
 * 
 * Coupon Code Format:
 * 
 * ISK-L5MN8P-A4B2C3D4
 * │   │      │
 * │   │      └── Random 8-char alphanumeric
 * │   └────────── Timestamp-based 6-char code
 * └────────────── Prefix (ISKCON)
 * 
 * 
 * Coupon Statuses:
 * 
 * - active: Generated, valid, not used
 * - used: Scanned and redeemed
 * - expired: Past expiry time
 * - cancelled: Cancelled by user before use
 * - invalid: Marked invalid by admin (fraud)
 * 
 * 
 * Example Request - Generate Coupon:
 * 
 * POST /api/coupons/generate
 * Authorization: Bearer <token>
 * {
 *   "festivalId": "507f1f77bcf86cd799439011",
 *   "latitude": 23.2599,
 *   "longitude": 77.4126
 * }
 * 
 * Success Response:
 * {
 *   "success": true,
 *   "message": "Coupon generated successfully",
 *   "data": {
 *     "couponCode": "ISK-L5MN8P-A4B2C3D4",
 *     "qrCodeData": "{...}",
 *     "festivalName": "Krishna Janmashtami 2025",
 *     "prasadamTime": "2025-08-15T22:00:00Z",
 *     "expiryTime": "2025-08-16T01:00:00Z",
 *     "status": "active"
 *   }
 * }
 * 
 * Error Response (Not in temple):
 * {
 *   "success": false,
 *   "message": "You must be within temple premises to generate coupon",
 *   "requiredRadius": 150,
 *   "templeLocation": {
 *     "latitude": 23.2599,
 *     "longitude": 77.4126
 *   }
 * }
 * 
 * 
 * Free vs Paid Coupons:
 * 
 * Timeline for Janmashtami Example:
 * 
 * Aug 14, 00:00 ──────────────────────────────> Generation starts (FREE)
 * Aug 15, 12:00 ──────────────────────────────> Free deadline ends
 * Aug 15, 12:01 ──────────────────────────────> Paid coupons begin (₹50)
 * Aug 15, 18:00 ──────────────────────────────> All generation ends
 * Aug 15, 22:00 ──────────────────────────────> Prasadam distribution
 * Aug 16, 01:00 ──────────────────────────────> Coupons expire
 */