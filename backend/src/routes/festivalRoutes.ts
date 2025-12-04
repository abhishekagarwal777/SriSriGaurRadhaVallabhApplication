import express from 'express';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Festival Routes
 * Handles festival events and coupon configuration
 * 
 * Note: Most festival controller functions need to be created
 * For now, implementing inline handlers
 */

// ==================== PUBLIC ROUTES ====================

/**
 * @route   GET /api/festivals
 * @desc    Get all festivals
 * @access  Public
 */
router.get(
  '/',
  [
    query('type')
      .optional()
      .isIn(['major_festival', 'monthly_program', 'weekly_program', 'special_event'])
      .withMessage('Invalid festival type'),
    query('status')
      .optional()
      .isIn(['upcoming', 'ongoing', 'completed', 'cancelled'])
      .withMessage('Invalid status'),
    query('fromDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid from date format'),
    query('toDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid to date format'),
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
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { type, status, fromDate, toDate, page = 1, limit = 20 } = req.query;
      
      const query: any = { isPublished: true };
      
      if (type) query.festivalType = type;
      if (status) query.status = status;
      if (fromDate || toDate) {
        query.festivalDate = {};
        if (fromDate) query.festivalDate.$gte = new Date(fromDate);
        if (toDate) query.festivalDate.$lte = new Date(toDate);
      }
      
      const festivals = await Festival.find(query)
        .sort({ festivalDate: 1 })
        .limit(Number(limit))
        .skip((Number(page) - 1) * Number(limit));
      
      const total = await Festival.countDocuments(query);
      
      res.status(200).json({
        success: true,
        count: festivals.length,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        data: festivals
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/upcoming
 * @desc    Get upcoming festivals
 * @access  Public
 */
router.get(
  '/upcoming',
  [
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { limit = 10 } = req.query;
      
      const festivals = await Festival.getUpcoming(Number(limit));
      
      res.status(200).json({
        success: true,
        count: festivals.length,
        data: festivals
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/ongoing
 * @desc    Get ongoing festivals
 * @access  Public
 */
router.get(
  '/ongoing',
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const festivals = await Festival.getOngoing();
      
      res.status(200).json({
        success: true,
        count: festivals.length,
        data: festivals
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/featured
 * @desc    Get featured festivals
 * @access  Public
 */
router.get(
  '/featured',
  [
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { limit = 5 } = req.query;
      
      const festivals = await Festival.getFeatured(Number(limit));
      
      res.status(200).json({
        success: true,
        count: festivals.length,
        data: festivals
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/type/:type
 * @desc    Get festivals by type
 * @access  Public
 */
router.get(
  '/type/:type',
  [
    param('type')
      .isIn(['major_festival', 'monthly_program', 'weekly_program', 'special_event'])
      .withMessage('Invalid festival type'),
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
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { type } = req.params;
      const { page = 1, limit = 20 } = req.query;
      
      const festivals = await Festival.getByType(type, Number(page), Number(limit));
      const total = await Festival.countDocuments({ festivalType: type, isPublished: true });
      
      res.status(200).json({
        success: true,
        count: festivals.length,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        data: festivals
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/calendar/:year/:month
 * @desc    Get monthly festival calendar
 * @access  Public
 */
router.get(
  '/calendar/:year/:month',
  [
    param('year')
      .isInt({ min: 2020, max: 2100 })
      .withMessage('Year must be between 2020 and 2100'),
    param('month')
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { year, month } = req.params;
      
      const festivals = await Festival.getCalendar(Number(year), Number(month));
      
      res.status(200).json({
        success: true,
        count: festivals.length,
        data: festivals
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/with-open-coupons
 * @desc    Get festivals with open coupon generation
 * @access  Public
 */
router.get(
  '/with-open-coupons',
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const festivals = await Festival.getWithOpenCoupons();
      
      res.status(200).json({
        success: true,
        count: festivals.length,
        data: festivals
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/slug/:slug
 * @desc    Get festival by slug
 * @access  Public
 */
router.get(
  '/slug/:slug',
  [
    param('slug')
      .trim()
      .notEmpty()
      .withMessage('Slug is required'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { slug } = req.params;
      
      const festival = await Festival.getBySlug(slug);
      
      if (!festival) {
        return res.status(404).json({
          success: false,
          message: 'Festival not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: festival
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/:id
 * @desc    Get single festival by ID
 * @access  Public
 */
router.get(
  '/:id',
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid festival ID'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { id } = req.params;
      
      const festival = await Festival.findById(id);
      
      if (!festival) {
        return res.status(404).json({
          success: false,
          message: 'Festival not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: festival
      });
    } catch (error) {
      next(error);
    }
  }
);

// ==================== ADMIN ROUTES ====================

/**
 * @route   POST /api/festivals/admin
 * @desc    Create new festival
 * @access  Private (Admin)
 */
router.post(
  '/admin',
  auth,
  checkRole('admin'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Festival name is required')
      .isLength({ max: 200 })
      .withMessage('Name must be less than 200 characters'),
    body('nameHindi')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Hindi name must be less than 200 characters'),
    body('festivalDate')
      .notEmpty()
      .withMessage('Festival date is required')
      .isISO8601()
      .withMessage('Invalid date format'),
    body('festivalType')
      .isIn(['major_festival', 'monthly_program', 'weekly_program', 'special_event'])
      .withMessage('Invalid festival type'),
    body('couponConfig.isCouponEnabled')
      .optional()
      .isBoolean()
      .withMessage('isCouponEnabled must be boolean'),
    body('couponConfig.maxCouponsPerUser')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Max coupons per user must be between 1 and 10'),
    body('couponConfig.totalCouponsAvailable')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Total coupons must be positive'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const festivalData = req.body;
      
      const festival = await Festival.create(festivalData);
      
      res.status(201).json({
        success: true,
        message: 'Festival created successfully',
        data: festival
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   PUT /api/festivals/admin/:id
 * @desc    Update festival
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid festival ID'),
    body('name')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Name must be less than 200 characters'),
    body('festivalDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid date format'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { id } = req.params;
      const updates = req.body;
      
      const festival = await Festival.findByIdAndUpdate(
        id,
        updates,
        { new: true, runValidators: true }
      );
      
      if (!festival) {
        return res.status(404).json({
          success: false,
          message: 'Festival not found'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Festival updated successfully',
        data: festival
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   DELETE /api/festivals/admin/:id
 * @desc    Delete festival
 * @access  Private (Admin)
 */
router.delete(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid festival ID'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { id } = req.params;
      
      const festival = await Festival.findByIdAndDelete(id);
      
      if (!festival) {
        return res.status(404).json({
          success: false,
          message: 'Festival not found'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Festival deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   PUT /api/festivals/admin/:id/coupon-config
 * @desc    Update coupon configuration
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/coupon-config',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid festival ID'),
    body('isCouponEnabled')
      .optional()
      .isBoolean()
      .withMessage('isCouponEnabled must be boolean'),
    body('maxCouponsPerUser')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Max coupons per user must be between 1 and 10'),
    body('totalCouponsAvailable')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Total coupons must be positive'),
    body('couponGenerationStartTime')
      .optional()
      .isISO8601()
      .withMessage('Invalid start time format'),
    body('freeCouponDeadline')
      .optional()
      .isISO8601()
      .withMessage('Invalid deadline format'),
    body('isPaidCouponEnabled')
      .optional()
      .isBoolean()
      .withMessage('isPaidCouponEnabled must be boolean'),
    body('paidCouponAmount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Paid coupon amount must be non-negative'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const { id } = req.params;
      const couponConfig = req.body;
      
      const festival = await Festival.findById(id);
      
      if (!festival) {
        return res.status(404).json({
          success: false,
          message: 'Festival not found'
        });
      }
      
      festival.couponConfig = { ...festival.couponConfig, ...couponConfig };
      await festival.save();
      
      res.status(200).json({
        success: true,
        message: 'Coupon configuration updated successfully',
        data: festival
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/festivals/admin/:id/statistics
 * @desc    Get festival statistics
 * @access  Private (Admin)
 */
router.get(
  '/admin/:id/statistics',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid festival ID'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Festival = require('../models/Festival').default;
      const Coupon = require('../models/Coupon').default;
      const { id } = req.params;
      
      const festival = await Festival.findById(id);
      
      if (!festival) {
        return res.status(404).json({
          success: false,
          message: 'Festival not found'
        });
      }
      
      // Get coupon statistics
      const stats = await Coupon.getFestivalStats(id);
      
      res.status(200).json({
        success: true,
        data: {
          festival: {
            name: festival.name,
            festivalDate: festival.festivalDate,
            status: festival.status
          },
          coupons: stats
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Public Routes:
 * - GET    /api/festivals                      - All festivals with filters
 * - GET    /api/festivals/upcoming             - Upcoming festivals
 * - GET    /api/festivals/ongoing              - Ongoing festivals
 * - GET    /api/festivals/featured             - Featured festivals
 * - GET    /api/festivals/type/:type           - Festivals by type
 * - GET    /api/festivals/calendar/:year/:month - Monthly calendar
 * - GET    /api/festivals/with-open-coupons    - Festivals with open coupons
 * - GET    /api/festivals/slug/:slug           - Festival by slug
 * - GET    /api/festivals/:id                  - Single festival
 * 
 * Admin Routes:
 * - POST   /api/festivals/admin                - Create festival
 * - PUT    /api/festivals/admin/:id            - Update festival
 * - DELETE /api/festivals/admin/:id            - Delete festival
 * - PUT    /api/festivals/admin/:id/coupon-config - Update coupon config
 * - GET    /api/festivals/admin/:id/statistics - Get statistics
 * 
 * 
 * Festival Types:
 * - major_festival    - Major festivals (Janmashtami, Gaura Purnima, etc.)
 * - monthly_program   - Monthly programs (Ekadashi)
 * - weekly_program    - Weekly programs (Sunday, Saturday)
 * - special_event     - Special one-time events
 * 
 * 
 * Festival Status:
 * - upcoming   - Festival hasn't started
 * - ongoing    - Festival is currently happening
 * - completed  - Festival has ended
 * - cancelled  - Festival was cancelled
 */