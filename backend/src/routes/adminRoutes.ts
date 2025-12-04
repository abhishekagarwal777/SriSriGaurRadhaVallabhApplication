import express from 'express';
import adminController from '../controllers/adminController';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Admin Routes
 * All routes require authentication
 * Some routes require specific roles (Super Admin, Admin, Sub-Admin)
 */

// ==================== ADMIN PROFILE MANAGEMENT ====================

/**
 * @route   GET /api/admin/profile
 * @desc    Get current admin profile
 * @access  Private (Admin)
 */
router.get(
  '/profile',
  auth,
  adminController.getAdminProfile
);

/**
 * @route   PUT /api/admin/profile
 * @desc    Update admin profile
 * @access  Private (Admin)
 */
router.put(
  '/profile',
  auth,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Invalid email format'),
    body('mobileNumber').optional().matches(/^[0-9]{10}$/).withMessage('Mobile number must be 10 digits'),
    validateRequest
  ],
  adminController.updateAdminProfile
);

/**
 * @route   PUT /api/admin/change-password
 * @desc    Change admin password
 * @access  Private (Admin)
 */
router.put(
  '/change-password',
  auth,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain uppercase, lowercase, and number'),
    validateRequest
  ],
  adminController.changePassword
);

// ==================== ADMIN CRUD (Super Admin Only) ====================

/**
 * @route   GET /api/admin/list
 * @desc    Get all admins
 * @access  Private (Super Admin)
 */
router.get(
  '/list',
  auth,
  checkRole('super_admin'),
  [
    query('role').optional().isIn(['super_admin', 'admin', 'sub_admin']).withMessage('Invalid role'),
    query('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  adminController.getAllAdmins
);

/**
 * @route   POST /api/admin/create
 * @desc    Create new admin
 * @access  Private (Super Admin)
 */
router.post(
  '/create',
  auth,
  checkRole('super_admin'),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('mobileNumber').matches(/^[0-9]{10}$/).withMessage('Mobile number must be 10 digits'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain uppercase, lowercase, and number'),
    body('role').isIn(['super_admin', 'admin', 'sub_admin']).withMessage('Invalid role'),
    validateRequest
  ],
  adminController.createAdmin
);

/**
 * @route   PUT /api/admin/:id
 * @desc    Update admin details
 * @access  Private (Super Admin)
 */
router.put(
  '/:id',
  auth,
  checkRole('super_admin'),
  [
    param('id').isMongoId().withMessage('Invalid admin ID'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Invalid email format'),
    body('mobileNumber').optional().matches(/^[0-9]{10}$/).withMessage('Mobile number must be 10 digits'),
    body('role').optional().isIn(['super_admin', 'admin', 'sub_admin']).withMessage('Invalid role'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
    validateRequest
  ],
  adminController.updateAdmin
);

/**
 * @route   DELETE /api/admin/:id
 * @desc    Delete admin (soft delete)
 * @access  Private (Super Admin)
 */
router.delete(
  '/:id',
  auth,
  checkRole('super_admin'),
  [
    param('id').isMongoId().withMessage('Invalid admin ID'),
    validateRequest
  ],
  adminController.deleteAdmin
);

// ==================== DASHBOARD & ANALYTICS ====================

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin)
 */
router.get(
  '/dashboard/stats',
  auth,
  adminController.getDashboardStats
);

/**
 * @route   GET /api/admin/analytics
 * @desc    Get analytics data with date range
 * @access  Private (Admin)
 */
router.get(
  '/analytics',
  auth,
  [
    query('startDate').optional().isISO8601().withMessage('Invalid start date format'),
    query('endDate').optional().isISO8601().withMessage('Invalid end date format'),
    validateRequest
  ],
  adminController.getAnalytics
);

// ==================== USER MANAGEMENT ====================

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filters
 * @access  Private (Admin)
 */
router.get(
  '/users',
  auth,
  [
    query('search').optional().trim(),
    query('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
    query('isVerified').optional().isBoolean().withMessage('isVerified must be boolean'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  adminController.getAllUsers
);

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get user details with activity
 * @access  Private (Admin)
 */
router.get(
  '/users/:id',
  auth,
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    validateRequest
  ],
  adminController.getUserDetails
);

/**
 * @route   PUT /api/admin/users/:id/status
 * @desc    Update user active status
 * @access  Private (Super Admin)
 */
router.put(
  '/users/:id/status',
  auth,
  checkRole('super_admin'),
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('isActive').isBoolean().withMessage('isActive is required and must be boolean'),
    validateRequest
  ],
  adminController.updateUserStatus
);

// ==================== COUPON MANAGEMENT ====================

/**
 * @route   GET /api/admin/coupons
 * @desc    Get all coupons with filters
 * @access  Private (Admin)
 */
router.get(
  '/coupons',
  auth,
  [
    query('festival').optional().isMongoId().withMessage('Invalid festival ID'),
    query('status').optional().isIn(['active', 'used', 'expired', 'cancelled', 'invalid']).withMessage('Invalid status'),
    query('isPaid').optional().isBoolean().withMessage('isPaid must be boolean'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  adminController.getAllCoupons
);

/**
 * @route   POST /api/admin/coupons/scan
 * @desc    Scan QR code to redeem coupon
 * @access  Private (Sub-Admin+)
 */
router.post(
  '/coupons/scan',
  auth,
  [
    body('couponCode').trim().notEmpty().withMessage('Coupon code is required'),
    body('location').optional().isObject().withMessage('Location must be an object'),
    body('location.latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
    body('location.longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
    validateRequest
  ],
  adminController.scanCoupon
);

/**
 * @route   PUT /api/admin/coupons/:id/validity
 * @desc    Mark coupon as valid/invalid
 * @access  Private (Admin)
 */
router.put(
  '/coupons/:id/validity',
  auth,
  checkRole('admin'),
  [
    param('id').isMongoId().withMessage('Invalid coupon ID'),
    body('isValid').isBoolean().withMessage('isValid is required and must be boolean'),
    body('reason').optional().trim().notEmpty().withMessage('Reason cannot be empty if provided'),
    validateRequest
  ],
  adminController.updateCouponValidity
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Admin Profile:
 * - GET    /api/admin/profile              - Get profile
 * - PUT    /api/admin/profile              - Update profile
 * - PUT    /api/admin/change-password      - Change password
 * 
 * Admin Management (Super Admin):
 * - GET    /api/admin/list                 - Get all admins
 * - POST   /api/admin/create               - Create admin
 * - PUT    /api/admin/:id                  - Update admin
 * - DELETE /api/admin/:id                  - Delete admin
 * 
 * Dashboard:
 * - GET    /api/admin/dashboard/stats      - Dashboard statistics
 * - GET    /api/admin/analytics            - Analytics data
 * 
 * User Management:
 * - GET    /api/admin/users                - Get all users
 * - GET    /api/admin/users/:id            - Get user details
 * - PUT    /api/admin/users/:id/status     - Update user status
 * 
 * Coupon Management:
 * - GET    /api/admin/coupons              - Get all coupons
 * - POST   /api/admin/coupons/scan         - Scan QR code
 * - PUT    /api/admin/coupons/:id/validity - Update validity
 */