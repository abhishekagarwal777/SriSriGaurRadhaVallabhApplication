import express from 'express';
import {
  getAllChapters,
  getChapterVerses,
  getVerse,
  getVerseById,
  getVerseBySlug,
  getVerseOfTheDay,
  getRandomVerse,
  searchVerses,
  getVersesByTheme,
  getPopularVerses,
  getMostFavorited,
  favoriteVerse,
  shareVerse,
  updateReadingProgress,
  getMyProgress,
  getMyFavorites,
  getGitaStatistics,
  getChapterStatistics,
  // Admin functions
  addVerse,
  updateVerse,
  deleteVerse,
  bulkImportVerses,
  updateVerseAudio
} from '../controllers/gitaController';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Gita Routes
 * Handles Bhagavad Gita verses (all 700 verses across 18 chapters)
 */

// ==================== PUBLIC ROUTES ====================

/**
 * @route   GET /api/gita/chapters
 * @desc    Get all 18 chapters summary
 * @access  Public
 */
router.get(
  '/chapters',
  getAllChapters
);

/**
 * @route   GET /api/gita/chapters/:chapterNumber/verses
 * @desc    Get all verses of a chapter
 * @access  Public
 */
router.get(
  '/chapters/:chapterNumber/verses',
  [
    param('chapterNumber')
      .isInt({ min: 1, max: 18 })
      .withMessage('Chapter number must be between 1 and 18'),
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
  getChapterVerses
);

/**
 * @route   GET /api/gita/chapters/:chapterNumber/verses/:verseNumber
 * @desc    Get specific verse by chapter and verse number
 * @access  Public
 */
router.get(
  '/chapters/:chapterNumber/verses/:verseNumber',
  [
    param('chapterNumber')
      .isInt({ min: 1, max: 18 })
      .withMessage('Chapter number must be between 1 and 18'),
    param('verseNumber')
      .isInt({ min: 1 })
      .withMessage('Verse number must be positive integer'),
    validateRequest
  ],
  getVerse
);

/**
 * @route   GET /api/gita/verses/:verseId
 * @desc    Get verse by verse ID (e.g., BG_2.47)
 * @access  Public
 */
router.get(
  '/verses/:verseId',
  [
    param('verseId')
      .matches(/^BG_\d{1,2}\.\d{1,3}$/)
      .withMessage('Verse ID must be in format BG_X.Y (e.g., BG_2.47)'),
    validateRequest
  ],
  getVerseById
);

/**
 * @route   GET /api/gita/verse-of-the-day
 * @desc    Get verse of the day (deterministic based on date)
 * @access  Public
 */
router.get(
  '/verse-of-the-day',
  getVerseOfTheDay
);

/**
 * @route   GET /api/gita/random
 * @desc    Get random verse
 * @access  Public
 */
router.get(
  '/random',
  getRandomVerse
);

/**
 * @route   GET /api/gita/search
 * @desc    Search verses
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
  searchVerses
);

/**
 * @route   GET /api/gita/theme/:theme
 * @desc    Get verses by theme/tag
 * @access  Public
 */
router.get(
  '/theme/:theme',
  [
    param('theme')
      .trim()
      .notEmpty()
      .withMessage('Theme is required')
      .isIn([
        'karma',
        'bhakti',
        'jnana',
        'dharma',
        'yoga',
        'atman',
        'brahman',
        'krishna',
        'surrender',
        'meditation',
        'detachment'
      ])
      .withMessage('Invalid theme'),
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
  getVersesByTheme
);

/**
 * @route   GET /api/gita/popular
 * @desc    Get popular verses (most viewed)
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
  getPopularVerses
);

/**
 * @route   GET /api/gita/most-favorited
 * @desc    Get most favorited verses
 * @access  Public
 */
router.get(
  '/most-favorited',
  [
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getMostFavorited
);

/**
 * @route   GET /api/gita/statistics
 * @desc    Get Gita statistics
 * @access  Public
 */
router.get(
  '/statistics',
  getGitaStatistics
);

/**
 * @route   GET /api/gita/chapters/:chapterNumber/statistics
 * @desc    Get chapter statistics
 * @access  Public
 */
router.get(
  '/chapters/:chapterNumber/statistics',
  [
    param('chapterNumber')
      .isInt({ min: 1, max: 18 })
      .withMessage('Chapter number must be between 1 and 18'),
    validateRequest
  ],
  getChapterStatistics
);

/**
 * @route   GET /api/gita/slug/:slug
 * @desc    Get verse by slug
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
  getVerseBySlug
);

// ==================== PRIVATE ROUTES (USER) ====================

/**
 * @route   POST /api/gita/verses/:verseId/favorite
 * @desc    Add/remove verse from favorites
 * @access  Private (User)
 */
router.post(
  '/verses/:verseId/favorite',
  auth,
  [
    param('verseId')
      .matches(/^BG_\d{1,2}\.\d{1,3}$/)
      .withMessage('Verse ID must be in format BG_X.Y (e.g., BG_2.47)'),
    validateRequest
  ],
  favoriteVerse
);

/**
 * @route   POST /api/gita/verses/:verseId/share
 * @desc    Track verse share
 * @access  Private (User)
 */
router.post(
  '/verses/:verseId/share',
  auth,
  [
    param('verseId')
      .matches(/^BG_\d{1,2}\.\d{1,3}$/)
      .withMessage('Verse ID must be in format BG_X.Y (e.g., BG_2.47)'),
    validateRequest
  ],
  shareVerse
);

/**
 * @route   POST /api/gita/progress
 * @desc    Update reading progress
 * @access  Private (User)
 */
router.post(
  '/progress',
  auth,
  [
    body('chapterNumber')
      .isInt({ min: 1, max: 18 })
      .withMessage('Chapter number must be between 1 and 18'),
    body('verseNumber')
      .isInt({ min: 1 })
      .withMessage('Verse number must be positive integer'),
    validateRequest
  ],
  updateReadingProgress
);

/**
 * @route   GET /api/gita/my-progress
 * @desc    Get user's reading progress
 * @access  Private (User)
 */
router.get(
  '/my-progress',
  auth,
  getMyProgress
);

/**
 * @route   GET /api/gita/my-favorites
 * @desc    Get user's favorite verses
 * @access  Private (User)
 */
router.get(
  '/my-favorites',
  auth,
  getMyFavorites
);

// ==================== ADMIN ROUTES ====================

/**
 * @route   POST /api/gita/admin/verses
 * @desc    Add new verse
 * @access  Private (Admin)
 */
router.post(
  '/admin/verses',
  auth,
  checkRole('admin'),
  [
    body('chapterNumber')
      .isInt({ min: 1, max: 18 })
      .withMessage('Chapter number must be between 1 and 18'),
    body('verseNumber')
      .isInt({ min: 1 })
      .withMessage('Verse number must be positive integer'),
    body('verseId')
      .matches(/^BG_\d{1,2}\.\d{1,3}$/)
      .withMessage('Verse ID must be in format BG_X.Y (e.g., BG_2.47)'),
    body('verseSanskrit')
      .trim()
      .notEmpty()
      .withMessage('Sanskrit verse is required'),
    body('verseTransliteration')
      .trim()
      .notEmpty()
      .withMessage('Transliteration is required'),
    body('translationEnglish')
      .trim()
      .notEmpty()
      .withMessage('English translation is required'),
    body('translationHindi')
      .trim()
      .notEmpty()
      .withMessage('Hindi translation is required'),
    body('purportEnglish')
      .trim()
      .notEmpty()
      .withMessage('English purport is required'),
    body('wordByWord')
      .isArray({ min: 1 })
      .withMessage('Word-by-word meanings are required'),
    validateRequest
  ],
  addVerse
);

/**
 * @route   PUT /api/gita/admin/verses/:verseId
 * @desc    Update verse
 * @access  Private (Admin)
 */
router.put(
  '/admin/verses/:verseId',
  auth,
  checkRole('admin'),
  [
    param('verseId')
      .matches(/^BG_\d{1,2}\.\d{1,3}$/)
      .withMessage('Verse ID must be in format BG_X.Y (e.g., BG_2.47)'),
    body('verseSanskrit')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Sanskrit verse cannot be empty'),
    body('verseTransliteration')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Transliteration cannot be empty'),
    body('translationEnglish')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('English translation cannot be empty'),
    body('translationHindi')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Hindi translation cannot be empty'),
    validateRequest
  ],
  updateVerse
);

/**
 * @route   DELETE /api/gita/admin/verses/:verseId
 * @desc    Delete verse
 * @access  Private (Admin)
 */
router.delete(
  '/admin/verses/:verseId',
  auth,
  checkRole('admin'),
  [
    param('verseId')
      .matches(/^BG_\d{1,2}\.\d{1,3}$/)
      .withMessage('Verse ID must be in format BG_X.Y (e.g., BG_2.47)'),
    validateRequest
  ],
  deleteVerse
);

/**
 * @route   POST /api/gita/admin/bulk-import
 * @desc    Bulk import verses (all 700 verses)
 * @access  Private (Admin)
 */
router.post(
  '/admin/bulk-import',
  auth,
  checkRole('admin'),
  [
    body('verses')
      .isArray({ min: 1 })
      .withMessage('Verses array is required with at least one verse'),
    validateRequest
  ],
  bulkImportVerses
);

/**
 * @route   PUT /api/gita/admin/verses/:verseId/audio
 * @desc    Update audio for verse
 * @access  Private (Admin)
 */
router.put(
  '/admin/verses/:verseId/audio',
  auth,
  checkRole('admin'),
  [
    param('verseId')
      .matches(/^BG_\d{1,2}\.\d{1,3}$/)
      .withMessage('Verse ID must be in format BG_X.Y (e.g., BG_2.47)'),
    body('audioUrl')
      .trim()
      .notEmpty()
      .withMessage('Audio URL is required')
      .isURL()
      .withMessage('Invalid audio URL'),
    body('speaker')
      .trim()
      .notEmpty()
      .withMessage('Speaker name is required'),
    body('duration')
      .isInt({ min: 1 })
      .withMessage('Duration must be positive integer (in seconds)'),
    validateRequest
  ],
  updateVerseAudio
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Public Routes:
 * - GET    /api/gita/chapters                              - All 18 chapters
 * - GET    /api/gita/chapters/:chapterNumber/verses        - Chapter verses
 * - GET    /api/gita/chapters/:chapterNumber/verses/:verseNumber - Specific verse
 * - GET    /api/gita/verses/:verseId                       - Verse by ID (BG_2.47)
 * - GET    /api/gita/verse-of-the-day                      - Daily verse
 * - GET    /api/gita/random                                - Random verse
 * - GET    /api/gita/search                                - Search verses
 * - GET    /api/gita/theme/:theme                          - Verses by theme
 * - GET    /api/gita/popular                               - Popular verses
 * - GET    /api/gita/most-favorited                        - Most favorited
 * - GET    /api/gita/statistics                            - Overall statistics
 * - GET    /api/gita/chapters/:chapterNumber/statistics    - Chapter statistics
 * - GET    /api/gita/slug/:slug                            - Verse by slug
 * 
 * Private Routes (User):
 * - POST   /api/gita/verses/:verseId/favorite              - Add/remove favorite
 * - POST   /api/gita/verses/:verseId/share                 - Track share
 * - POST   /api/gita/progress                              - Update reading progress
 * - GET    /api/gita/my-progress                           - Get reading progress
 * - GET    /api/gita/my-favorites                          - Get favorite verses
 * 
 * Admin Routes:
 * - POST   /api/gita/admin/verses                          - Add verse
 * - PUT    /api/gita/admin/verses/:verseId                 - Update verse
 * - DELETE /api/gita/admin/verses/:verseId                 - Delete verse
 * - POST   /api/gita/admin/bulk-import                     - Import all 700 verses
 * - PUT    /api/gita/admin/verses/:verseId/audio           - Update audio
 * 
 * 
 * Bhagavad Gita Structure:
 * - Total: 18 Chapters
 * - Total: 700 Verses
 * - Language: Sanskrit, English, Hindi
 * - Audio: By Savyasachi Prabhu
 * 
 * 
 * Famous Chapters:
 * 1. Chapter 1  - Arjuna's Dilemma (47 verses)
 * 2. Chapter 2  - Sankhya Yoga (72 verses) - Most famous (BG 2.47)
 * 3. Chapter 3  - Karma Yoga (43 verses)
 * 4. Chapter 4  - Jnana Yoga (42 verses)
 * 5. Chapter 5  - Karma Sannyasa (29 verses)
 * 6. Chapter 6  - Dhyana Yoga (47 verses)
 * 7. Chapter 7  - Jnana Vijnana (30 verses)
 * 8. Chapter 8  - Aksara Brahma (28 verses)
 * 9. Chapter 9  - Rajavidya (34 verses)
 * 10. Chapter 10 - Vibhuti Yoga (42 verses)
 * 11. Chapter 11 - Vishvarupa (55 verses) - Universal Form
 * 12. Chapter 12 - Bhakti Yoga (20 verses)
 * 13. Chapter 13 - Kshetra Kshetrajna (35 verses)
 * 14. Chapter 14 - Guna Traya (27 verses)
 * 15. Chapter 15 - Purushottama (20 verses)
 * 16. Chapter 16 - Daivasura Sampada (24 verses)
 * 17. Chapter 17 - Shraddha Traya (28 verses)
 * 18. Chapter 18 - Moksha Sannyasa (78 verses) - Longest chapter
 * 
 * 
 * Verse ID Format:
 * BG_X.Y
 * │  │ │
 * │  │ └── Verse number (1-78)
 * │  └──── Chapter number (1-18)
 * └─────── Bhagavad Gita prefix
 * 
 * Examples:
 * - BG_2.47  - Chapter 2, Verse 47 (Famous karma yoga verse)
 * - BG_18.66 - Chapter 18, Verse 66 (Final verse on surrender)
 * 
 * 
 * Themes:
 * - karma      - Karma Yoga (action without attachment)
 * - bhakti     - Devotional service
 * - jnana      - Knowledge/wisdom
 * - dharma     - Duty/righteousness
 * - yoga       - Union with God
 * - atman      - Soul/self
 * - brahman    - Absolute Truth
 * - krishna    - Supreme Lord
 * - surrender  - Giving up to God
 * - meditation - Dhyana yoga
 * - detachment - Vairagya
 * 
 * 
 * Reading Progress:
 * User progress tracked in User model:
 * {
 *   lastReadChapter: 2,
 *   lastReadVerse: 47,
 *   completedChapters: [1, 2],
 *   totalVersesRead: 119,
 *   favorites: ["BG_2.47", "BG_18.66"]
 * }
 * 
 * Completion percentage: (totalVersesRead / 700) * 100
 */