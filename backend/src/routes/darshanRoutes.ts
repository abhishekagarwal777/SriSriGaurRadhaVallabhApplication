import express from 'express';
import {
  getTodaysDarshan,
  getDarshanByDate,
  getDarshanByType,
  getRecentDarshan,
  getFeaturedDarshan,
  getDarshanByDateRange,
  getFestivalDarshan,
  getDarshanBySlug,
  getDarshanById,
  searchDarshan,
  trackDownload,
  trackShare,
  getDarshanStatistics,
  getMostViewedDarshan,
  // Admin functions
  uploadDarshan,
  getAllDarshanAdmin,
  updateDarshan,
  deleteDarshan,
  publishDarshan,
  unpublishDarshan,
  archiveDarshan,
  addImageToDarshan,
  removeImageFromDarshan,
  reorderImages
} from '../controllers/darshanController';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { uploadMultipleImages, uploadSingleImage } from '../middleware/upload';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Darshan Routes
 * Handles daily darshan photo galleries
 */

// ==================== PUBLIC ROUTES ====================

/**
 * @route   GET /api/darshan/today
 * @desc    Get today's darshan
 * @access  Public
 */
router.get(
  '/today',
  getTodaysDarshan
);

/**
 * @route   GET /api/darshan/date/:date
 * @desc    Get darshan by specific date
 * @access  Public
 */
router.get(
  '/date/:date',
  [
    param('date')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format'),
    validateRequest
  ],
  getDarshanByDate
);

/**
 * @route   GET /api/darshan/type/:type
 * @desc    Get darshan by type
 * @access  Public
 */
router.get(
  '/type/:type',
  [
    param('type')
      .isIn([
        'mangala_arati',
        'sringar_arati',
        'raj_bhog_arati',
        'uthapan_arati',
        'gaur_arati',
        'shayan_arati',
        'festival_darshan',
        'special_darshan'
      ])
      .withMessage('Invalid darshan type'),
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
  getDarshanByType
);

/**
 * @route   GET /api/darshan/recent
 * @desc    Get recent darshan
 * @access  Public
 */
router.get(
  '/recent',
  [
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getRecentDarshan
);

/**
 * @route   GET /api/darshan/featured
 * @desc    Get featured darshan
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
  getFeaturedDarshan
);

/**
 * @route   GET /api/darshan/date-range
 * @desc    Get darshan by date range
 * @access  Public
 */
router.get(
  '/date-range',
  [
    query('startDate')
      .notEmpty()
      .withMessage('Start date is required')
      .isISO8601()
      .withMessage('Invalid start date format'),
    query('endDate')
      .notEmpty()
      .withMessage('End date is required')
      .isISO8601()
      .withMessage('Invalid end date format'),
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
  getDarshanByDateRange
);

/**
 * @route   GET /api/darshan/festival/:festivalId
 * @desc    Get festival darshan
 * @access  Public
 */
router.get(
  '/festival/:festivalId',
  [
    param('festivalId')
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
  getFestivalDarshan
);

/**
 * @route   GET /api/darshan/search
 * @desc    Search darshan
 * @access  Public
 */
router.get(
  '/search',
  [
    query('q')
      .trim()
      .notEmpty()
      .withMessage('Search query is required'),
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
  searchDarshan
);

/**
 * @route   GET /api/darshan/statistics/overview
 * @desc    Get darshan statistics
 * @access  Public
 */
router.get(
  '/statistics/overview',
  getDarshanStatistics
);

/**
 * @route   GET /api/darshan/most-viewed
 * @desc    Get most viewed darshan
 * @access  Public
 */
router.get(
  '/most-viewed',
  [
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getMostViewedDarshan
);

/**
 * @route   GET /api/darshan/slug/:slug
 * @desc    Get darshan by slug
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
  getDarshanBySlug
);

/**
 * @route   GET /api/darshan/:id
 * @desc    Get single darshan by ID
 * @access  Public
 */
router.get(
  '/:id',
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    validateRequest
  ],
  getDarshanById
);

// ==================== PRIVATE ROUTES (USER) ====================

/**
 * @route   POST /api/darshan/:id/download
 * @desc    Track darshan download
 * @access  Private
 */
router.post(
  '/:id/download',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    validateRequest
  ],
  trackDownload
);

/**
 * @route   POST /api/darshan/:id/share
 * @desc    Track darshan share
 * @access  Private
 */
router.post(
  '/:id/share',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    validateRequest
  ],
  trackShare
);

// ==================== ADMIN ROUTES ====================

/**
 * @route   POST /api/darshan/admin/upload
 * @desc    Upload darshan photos (10-30 images)
 * @access  Private (Admin)
 */
router.post(
  '/admin/upload',
  auth,
  checkRole('admin'),
  uploadMultipleImages, // Max 30 images (configured in middleware)
  [
    body('darshanDate')
      .notEmpty()
      .withMessage('Darshan date is required')
      .isISO8601()
      .withMessage('Invalid date format'),
    body('darshanType')
      .isIn([
        'mangala_arati',
        'sringar_arati',
        'raj_bhog_arati',
        'uthapan_arati',
        'gaur_arati',
        'shayan_arati',
        'festival_darshan',
        'special_darshan'
      ])
      .withMessage('Invalid darshan type'),
    body('darshanTime')
      .optional()
      .isISO8601()
      .withMessage('Invalid time format'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title must be less than 200 characters'),
    body('titleHindi')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title (Hindi) must be less than 200 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description must be less than 1000 characters'),
    body('festivalId')
      .optional()
      .isMongoId()
      .withMessage('Invalid festival ID'),
    body('isFeatured')
      .optional()
      .isBoolean()
      .withMessage('isFeatured must be boolean'),
    validateRequest
  ],
  uploadDarshan
);

/**
 * @route   GET /api/darshan/admin/all
 * @desc    Get all darshan (including unpublished)
 * @access  Private (Admin)
 */
router.get(
  '/admin/all',
  auth,
  checkRole('admin'),
  [
    query('status')
      .optional()
      .isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status'),
    query('type')
      .optional()
      .isIn([
        'mangala_arati',
        'sringar_arati',
        'raj_bhog_arati',
        'uthapan_arati',
        'gaur_arati',
        'shayan_arati',
        'festival_darshan',
        'special_darshan'
      ])
      .withMessage('Invalid darshan type'),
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
  getAllDarshanAdmin
);

/**
 * @route   PUT /api/darshan/admin/:id
 * @desc    Update darshan
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title must be less than 200 characters'),
    body('titleHindi')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title (Hindi) must be less than 200 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description must be less than 1000 characters'),
    body('isFeatured')
      .optional()
      .isBoolean()
      .withMessage('isFeatured must be boolean'),
    validateRequest
  ],
  updateDarshan
);

/**
 * @route   DELETE /api/darshan/admin/:id
 * @desc    Delete darshan
 * @access  Private (Admin)
 */
router.delete(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    validateRequest
  ],
  deleteDarshan
);

/**
 * @route   PUT /api/darshan/admin/:id/publish
 * @desc    Publish darshan
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/publish',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    validateRequest
  ],
  publishDarshan
);

/**
 * @route   PUT /api/darshan/admin/:id/unpublish
 * @desc    Unpublish darshan
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/unpublish',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    validateRequest
  ],
  unpublishDarshan
);

/**
 * @route   PUT /api/darshan/admin/:id/archive
 * @desc    Archive darshan
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/archive',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    validateRequest
  ],
  archiveDarshan
);

/**
 * @route   POST /api/darshan/admin/:id/images
 * @desc    Add image to darshan
 * @access  Private (Admin)
 */
router.post(
  '/admin/:id/images',
  auth,
  checkRole('admin'),
  uploadSingleImage,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    body('caption')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Caption must be less than 200 characters'),
    body('captionHindi')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Caption (Hindi) must be less than 200 characters'),
    validateRequest
  ],
  addImageToDarshan
);

/**
 * @route   DELETE /api/darshan/admin/:id/images/:imageId
 * @desc    Remove image from darshan
 * @access  Private (Admin)
 */
router.delete(
  '/admin/:id/images/:imageId',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    param('imageId')
      .isMongoId()
      .withMessage('Invalid image ID'),
    validateRequest
  ],
  removeImageFromDarshan
);

/**
 * @route   PUT /api/darshan/admin/:id/images/reorder
 * @desc    Reorder darshan images
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/images/reorder',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid darshan ID'),
    body('imageIds')
      .isArray({ min: 1 })
      .withMessage('imageIds must be an array with at least one item'),
    body('imageIds.*')
      .isMongoId()
      .withMessage('Each imageId must be valid'),
    validateRequest
  ],
  reorderImages
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Public Routes:
 * - GET    /api/darshan/today                      - Today's darshan
 * - GET    /api/darshan/date/:date                 - Darshan by date
 * - GET    /api/darshan/type/:type                 - Darshan by type
 * - GET    /api/darshan/recent                     - Recent darshan
 * - GET    /api/darshan/featured                   - Featured darshan
 * - GET    /api/darshan/date-range                 - Darshan by date range
 * - GET    /api/darshan/festival/:festivalId       - Festival darshan
 * - GET    /api/darshan/search                     - Search darshan
 * - GET    /api/darshan/statistics/overview        - Statistics
 * - GET    /api/darshan/most-viewed                - Most viewed
 * - GET    /api/darshan/slug/:slug                 - Darshan by slug
 * - GET    /api/darshan/:id                        - Single darshan
 * 
 * Private Routes (User):
 * - POST   /api/darshan/:id/download               - Track download
 * - POST   /api/darshan/:id/share                  - Track share
 * 
 * Admin Routes:
 * - POST   /api/darshan/admin/upload               - Upload darshan (10-30 images)
 * - GET    /api/darshan/admin/all                  - Get all (including unpublished)
 * - PUT    /api/darshan/admin/:id                  - Update darshan
 * - DELETE /api/darshan/admin/:id                  - Delete darshan
 * - PUT    /api/darshan/admin/:id/publish          - Publish darshan
 * - PUT    /api/darshan/admin/:id/unpublish        - Unpublish darshan
 * - PUT    /api/darshan/admin/:id/archive          - Archive darshan
 * - POST   /api/darshan/admin/:id/images           - Add single image
 * - DELETE /api/darshan/admin/:id/images/:imageId  - Remove image
 * - PUT    /api/darshan/admin/:id/images/reorder   - Reorder images
 * 
 * 
 * Darshan Types:
 * - mangala_arati      - Mangala Arati (4:30 AM)
 * - sringar_arati      - Sringar Arati (7:15 AM)
 * - raj_bhog_arati     - Raj Bhog Arati (12:30 PM)
 * - uthapan_arati      - Uthapan Arati (4:30 PM)
 * - gaur_arati         - Gaur Arati (7:00 PM)
 * - shayan_arati       - Shayan Arati (8:30 PM)
 * - festival_darshan   - Festival Darshan
 * - special_darshan    - Special Occasions
 * 
 * 
 * Admin Upload Requirements (per DRD):
 * - Daily: 10-12 photos for Mangala Arati
 * - Daily: 10-12 photos for Sringar Arati
 * - Festivals: 15-20 photos per festival
 * - Total: 25-30 photos daily (non-festival days)
 * - Validation: Minimum 10, Maximum 30 images per upload
 * 
 * 
 * Image Upload Flow:
 * 1. Admin uploads 10-30 images via multipart/form-data
 * 2. Images stored temporarily on server
 * 3. Each image uploaded to Firebase Storage
 * 4. URLs stored in database
 * 5. Thumbnails generated (optional)
 * 6. Local files cleaned up
 * 7. Darshan published
 * 8. Push notification sent to all users
 */