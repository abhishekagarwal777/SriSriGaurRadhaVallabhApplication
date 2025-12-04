import express from 'express';
import {
  getAllLectures,
  getLecturesByType,
  getLecturesBySpeaker,
  getRecentLectures,
  getTodaysLectures,
  getFeaturedLectures,
  getPopularLectures,
  getLecturesBySeries,
  getLectureBySlug,
  getLectureById,
  searchLectures,
  likeLecture,
  shareLecture,
  favoriteLecture,
  getLectureStatistics,
  getCountBySpeaker,
  // Admin functions
  addLecture,
  getAllLecturesAdmin,
  updateLecture,
  deleteLecture,
  publishLecture,
  unpublishLecture,
  toggleFeatured,
  bulkImportLectures,
  syncYouTubeDetails
} from '../controllers/lectureController';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Lecture Routes
 * Handles daily YouTube lectures from ISKCON Bhopal
 */

// ==================== PUBLIC ROUTES ====================

/**
 * @route   GET /api/lectures
 * @desc    Get all lectures with filters
 * @access  Public
 */
router.get(
  '/',
  [
    query('type')
      .optional()
      .isIn([
        'bhagavatam',
        'bhagavad_gita',
        'caitanya_caritamrita',
        'nectar_of_devotion',
        'nectar_of_instruction',
        'festival',
        'guest_lecture',
        'seminar',
        'kirtan',
        'youth_program',
        'sunday_feast',
        'other'
      ])
      .withMessage('Invalid lecture type'),
    query('speaker')
      .optional()
      .trim(),
    query('language')
      .optional()
      .isIn(['english', 'hindi', 'bengali', 'sanskrit', 'mixed'])
      .withMessage('Invalid language'),
    query('status')
      .optional()
      .isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status'),
    query('featured')
      .optional()
      .isBoolean()
      .withMessage('Featured must be boolean'),
    query('search')
      .optional()
      .trim(),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('sort')
      .optional()
      .trim(),
    validateRequest
  ],
  getAllLectures
);

/**
 * @route   GET /api/lectures/type/:type
 * @desc    Get lectures by type
 * @access  Public
 */
router.get(
  '/type/:type',
  [
    param('type')
      .isIn([
        'bhagavatam',
        'bhagavad_gita',
        'caitanya_caritamrita',
        'nectar_of_devotion',
        'nectar_of_instruction',
        'festival',
        'guest_lecture',
        'seminar',
        'kirtan',
        'youth_program',
        'sunday_feast',
        'other'
      ])
      .withMessage('Invalid lecture type'),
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
  getLecturesByType
);

/**
 * @route   GET /api/lectures/speaker/:speakerName
 * @desc    Get lectures by speaker
 * @access  Public
 */
router.get(
  '/speaker/:speakerName',
  [
    param('speakerName')
      .trim()
      .notEmpty()
      .withMessage('Speaker name is required'),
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
  getLecturesBySpeaker
);

/**
 * @route   GET /api/lectures/recent
 * @desc    Get recent lectures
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
  getRecentLectures
);

/**
 * @route   GET /api/lectures/today
 * @desc    Get today's lectures
 * @access  Public
 */
router.get(
  '/today',
  getTodaysLectures
);

/**
 * @route   GET /api/lectures/featured
 * @desc    Get featured lectures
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
  getFeaturedLectures
);

/**
 * @route   GET /api/lectures/popular
 * @desc    Get popular lectures (most viewed)
 * @access  Public
 */
router.get(
  '/popular',
  [
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getPopularLectures
);

/**
 * @route   GET /api/lectures/series/:seriesName
 * @desc    Get lectures by series/playlist
 * @access  Public
 */
router.get(
  '/series/:seriesName',
  [
    param('seriesName')
      .trim()
      .notEmpty()
      .withMessage('Series name is required'),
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
  getLecturesBySeries
);

/**
 * @route   GET /api/lectures/search
 * @desc    Search lectures
 * @access  Public
 */
router.get(
  '/search',
  [
    query('q')
      .trim()
      .notEmpty()
      .withMessage('Search query is required')
      .isLength({ min: 2 })
      .withMessage('Search query must be at least 2 characters'),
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
  searchLectures
);

/**
 * @route   GET /api/lectures/statistics/overview
 * @desc    Get lecture statistics
 * @access  Public
 */
router.get(
  '/statistics/overview',
  getLectureStatistics
);

/**
 * @route   GET /api/lectures/statistics/by-speaker
 * @desc    Get count by speaker
 * @access  Public
 */
router.get(
  '/statistics/by-speaker',
  getCountBySpeaker
);

/**
 * @route   GET /api/lectures/slug/:slug
 * @desc    Get lecture by slug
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
  getLectureBySlug
);

/**
 * @route   GET /api/lectures/:id
 * @desc    Get single lecture by ID
 * @access  Public
 */
router.get(
  '/:id',
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  getLectureById
);

// ==================== PRIVATE ROUTES (USER) ====================

/**
 * @route   POST /api/lectures/:id/like
 * @desc    Like a lecture
 * @access  Private (User)
 */
router.post(
  '/:id/like',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  likeLecture
);

/**
 * @route   POST /api/lectures/:id/share
 * @desc    Track lecture share
 * @access  Private (User)
 */
router.post(
  '/:id/share',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  shareLecture
);

/**
 * @route   POST /api/lectures/:id/favorite
 * @desc    Add lecture to favorites
 * @access  Private (User)
 */
router.post(
  '/:id/favorite',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  favoriteLecture
);

// ==================== ADMIN ROUTES ====================

/**
 * @route   POST /api/lectures/admin
 * @desc    Add new lecture
 * @access  Private (Admin)
 */
router.post(
  '/admin',
  auth,
  checkRole('admin'),
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 300 })
      .withMessage('Title must be less than 300 characters'),
    body('titleHindi')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Title (Hindi) must be less than 300 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ max: 2000 })
      .withMessage('Description must be less than 2000 characters'),
    body('lectureType')
      .isIn([
        'bhagavatam',
        'bhagavad_gita',
        'caitanya_caritamrita',
        'nectar_of_devotion',
        'nectar_of_instruction',
        'festival',
        'guest_lecture',
        'seminar',
        'kirtan',
        'youth_program',
        'sunday_feast',
        'other'
      ])
      .withMessage('Invalid lecture type'),
    body('lectureDate')
      .notEmpty()
      .withMessage('Lecture date is required')
      .isISO8601()
      .withMessage('Invalid lecture date format'),
    body('youtubeDetails.videoId')
      .trim()
      .notEmpty()
      .withMessage('YouTube video ID is required')
      .matches(/^[A-Za-z0-9_-]{11}$/)
      .withMessage('Invalid YouTube video ID format'),
    body('language')
      .isIn(['english', 'hindi', 'bengali', 'sanskrit', 'mixed'])
      .withMessage('Invalid language'),
    body('speaker.name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Speaker name cannot be empty'),
    validateRequest
  ],
  addLecture
);

/**
 * @route   GET /api/lectures/admin/all
 * @desc    Get all lectures (including unpublished)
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
        'bhagavatam',
        'bhagavad_gita',
        'caitanya_caritamrita',
        'nectar_of_devotion',
        'nectar_of_instruction',
        'festival',
        'guest_lecture',
        'seminar',
        'kirtan',
        'youth_program',
        'sunday_feast',
        'other'
      ])
      .withMessage('Invalid lecture type'),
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
  getAllLecturesAdmin
);

/**
 * @route   PUT /api/lectures/admin/:id
 * @desc    Update lecture
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Title must be less than 300 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Description must be less than 2000 characters'),
    body('lectureType')
      .optional()
      .isIn([
        'bhagavatam',
        'bhagavad_gita',
        'caitanya_caritamrita',
        'nectar_of_devotion',
        'nectar_of_instruction',
        'festival',
        'guest_lecture',
        'seminar',
        'kirtan',
        'youth_program',
        'sunday_feast',
        'other'
      ])
      .withMessage('Invalid lecture type'),
    body('youtubeDetails.videoId')
      .optional()
      .matches(/^[A-Za-z0-9_-]{11}$/)
      .withMessage('Invalid YouTube video ID format'),
    validateRequest
  ],
  updateLecture
);

/**
 * @route   DELETE /api/lectures/admin/:id
 * @desc    Delete lecture
 * @access  Private (Admin)
 */
router.delete(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  deleteLecture
);

/**
 * @route   PUT /api/lectures/admin/:id/publish
 * @desc    Publish lecture
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/publish',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  publishLecture
);

/**
 * @route   PUT /api/lectures/admin/:id/unpublish
 * @desc    Unpublish lecture
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/unpublish',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  unpublishLecture
);

/**
 * @route   PUT /api/lectures/admin/:id/featured
 * @desc    Toggle featured status
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/featured',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  toggleFeatured
);

/**
 * @route   POST /api/lectures/admin/bulk-import
 * @desc    Bulk import lectures
 * @access  Private (Admin)
 */
router.post(
  '/admin/bulk-import',
  auth,
  checkRole('admin'),
  [
    body('lectures')
      .isArray({ min: 1 })
      .withMessage('Lectures array is required with at least one lecture'),
    validateRequest
  ],
  bulkImportLectures
);

/**
 * @route   PUT /api/lectures/admin/:id/sync-youtube
 * @desc    Sync YouTube video details (views, likes, etc.)
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/sync-youtube',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid lecture ID'),
    validateRequest
  ],
  syncYouTubeDetails
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Public Routes:
 * - GET    /api/lectures                          - All lectures with filters
 * - GET    /api/lectures/type/:type               - Lectures by type
 * - GET    /api/lectures/speaker/:speakerName     - Lectures by speaker
 * - GET    /api/lectures/recent                   - Recent lectures
 * - GET    /api/lectures/today                    - Today's lectures
 * - GET    /api/lectures/featured                 - Featured lectures
 * - GET    /api/lectures/popular                  - Popular lectures
 * - GET    /api/lectures/series/:seriesName       - Lectures by series
 * - GET    /api/lectures/search                   - Search lectures
 * - GET    /api/lectures/statistics/overview      - Statistics
 * - GET    /api/lectures/statistics/by-speaker    - Count by speaker
 * - GET    /api/lectures/slug/:slug               - Lecture by slug
 * - GET    /api/lectures/:id                      - Single lecture
 * 
 * Private Routes (User):
 * - POST   /api/lectures/:id/like                 - Like lecture
 * - POST   /api/lectures/:id/share                - Track share
 * - POST   /api/lectures/:id/favorite             - Add to favorites
 * 
 * Admin Routes:
 * - POST   /api/lectures/admin                    - Add lecture
 * - GET    /api/lectures/admin/all                - Get all (including unpublished)
 * - PUT    /api/lectures/admin/:id                - Update lecture
 * - DELETE /api/lectures/admin/:id                - Delete lecture
 * - PUT    /api/lectures/admin/:id/publish        - Publish lecture
 * - PUT    /api/lectures/admin/:id/unpublish      - Unpublish lecture
 * - PUT    /api/lectures/admin/:id/featured       - Toggle featured
 * - POST   /api/lectures/admin/bulk-import        - Bulk import
 * - PUT    /api/lectures/admin/:id/sync-youtube   - Sync YouTube stats
 * 
 * 
 * Lecture Types:
 * - bhagavatam              - Srimad Bhagavatam classes
 * - bhagavad_gita           - Bhagavad Gita classes
 * - caitanya_caritamrita    - Caitanya Caritamrita classes
 * - nectar_of_devotion      - Nectar of Devotion classes
 * - nectar_of_instruction   - Nectar of Instruction classes
 * - festival                - Festival lectures
 * - guest_lecture           - Special guest speakers
 * - seminar                 - Seminars and workshops
 * - kirtan                  - Recorded kirtans
 * - youth_program           - Youth program recordings
 * - sunday_feast            - Sunday feast lectures
 * - other                   - Other lectures
 * 
 * 
 * YouTube Integration:
 * Video ID Format: 11 characters (A-Z, a-z, 0-9, _, -)
 * Example: dQw4w9WgXcQ
 * 
 * Full URL: https://www.youtube.com/watch?v=dQw4w9WgXcQ
 * Embed URL: https://www.youtube.com/embed/dQw4w9WgXcQ
 * Thumbnail: https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg
 * 
 * 
 * Series/Playlist Examples:
 * - "Srimad Bhagavatam Canto 1"
 * - "Bhagavad Gita Chapter 2"
 * - "Janmashtami 2025 Series"
 * - "Guest Lectures 2025"
 * 
 * 
 * Languages:
 * - english   - English only
 * - hindi     - Hindi only
 * - bengali   - Bengali only
 * - sanskrit  - Sanskrit only
 * - mixed     - Multiple languages
 */