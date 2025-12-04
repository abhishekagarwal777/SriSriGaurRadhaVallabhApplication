import express from 'express';
import {
  getAllBooks,
  getPrabhupadaBooks,
  getBhaktiVikasBooks,
  getBooksByCategory,
  getFeaturedBooks,
  getRecommendedBooks,
  getBestsellers,
  getPopularBooks,
  getTopRatedBooks,
  getNewReleases,
  getDownloadableBooks,
  getBooksBySeries,
  getBookById,
  getBookBySlug,
  searchBooks,
  trackDownload,
  trackShare,
  rateBook,
  getBooksStatistics,
  getCountByAuthor,
  // Admin functions
  addBook,
  updateBook,
  deleteBook,
  updateBookStatus,
  toggleFeatured,
  toggleBestseller,
  bulkImportBooks
} from '../controllers/bookController';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Book Routes
 * Handles books library management
 */

// ==================== PUBLIC ROUTES ====================

/**
 * @route   GET /api/books
 * @desc    Get all books with filters
 * @access  Public
 */
router.get(
  '/',
  [
    query('author').optional().isIn(['srila_prabhupada', 'bhakti_vikas_swami', 'other']).withMessage('Invalid author'),
    query('category').optional().isIn([
      'philosophy', 'biography', 'scriptural', 'devotional', 
      'practical', 'children', 'youth', 'poetry', 'general'
    ]).withMessage('Invalid category'),
    query('language').optional().isIn(['english', 'hindi', 'bengali', 'sanskrit', 'other']).withMessage('Invalid language'),
    query('format').optional().isIn(['hardcover', 'paperback', 'ebook', 'audiobook', 'pdf']).withMessage('Invalid format'),
    query('status').optional().isIn(['available', 'out_of_stock', 'coming_soon']).withMessage('Invalid status'),
    query('featured').optional().isBoolean().withMessage('Featured must be boolean'),
    query('bestseller').optional().isBoolean().withMessage('Bestseller must be boolean'),
    query('search').optional().trim(),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('sort').optional().trim(),
    validateRequest
  ],
  getAllBooks
);

/**
 * @route   GET /api/books/prabhupada
 * @desc    Get books by Srila Prabhupada
 * @access  Public
 */
router.get(
  '/prabhupada',
  [
    query('category').optional().isIn([
      'philosophy', 'biography', 'scriptural', 'devotional', 
      'practical', 'children', 'youth', 'poetry', 'general'
    ]).withMessage('Invalid category'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  getPrabhupadaBooks
);

/**
 * @route   GET /api/books/bhakti-vikas
 * @desc    Get books by Bhakti Vikas Swami
 * @access  Public
 */
router.get(
  '/bhakti-vikas',
  [
    query('category').optional().isIn([
      'philosophy', 'biography', 'scriptural', 'devotional', 
      'practical', 'children', 'youth', 'poetry', 'general'
    ]).withMessage('Invalid category'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  getBhaktiVikasBooks
);

/**
 * @route   GET /api/books/category/:category
 * @desc    Get books by category
 * @access  Public
 */
router.get(
  '/category/:category',
  [
    param('category').isIn([
      'philosophy', 'biography', 'scriptural', 'devotional', 
      'practical', 'children', 'youth', 'poetry', 'general'
    ]).withMessage('Invalid category'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  getBooksByCategory
);

/**
 * @route   GET /api/books/featured
 * @desc    Get featured books
 * @access  Public
 */
router.get(
  '/featured',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getFeaturedBooks
);

/**
 * @route   GET /api/books/recommended
 * @desc    Get recommended books
 * @access  Public
 */
router.get(
  '/recommended',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getRecommendedBooks
);

/**
 * @route   GET /api/books/bestsellers
 * @desc    Get bestselling books
 * @access  Public
 */
router.get(
  '/bestsellers',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getBestsellers
);

/**
 * @route   GET /api/books/popular
 * @desc    Get popular books (most viewed)
 * @access  Public
 */
router.get(
  '/popular',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getPopularBooks
);

/**
 * @route   GET /api/books/top-rated
 * @desc    Get top rated books
 * @access  Public
 */
router.get(
  '/top-rated',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getTopRatedBooks
);

/**
 * @route   GET /api/books/new-releases
 * @desc    Get new releases
 * @access  Public
 */
router.get(
  '/new-releases',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  getNewReleases
);

/**
 * @route   GET /api/books/downloadable
 * @desc    Get downloadable books
 * @access  Public
 */
router.get(
  '/downloadable',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  getDownloadableBooks
);

/**
 * @route   GET /api/books/series/:seriesName
 * @desc    Get books by series
 * @access  Public
 */
router.get(
  '/series/:seriesName',
  [
    param('seriesName').trim().notEmpty().withMessage('Series name is required'),
    validateRequest
  ],
  getBooksBySeries
);

/**
 * @route   GET /api/books/search
 * @desc    Search books
 * @access  Public
 */
router.get(
  '/search',
  [
    query('q').trim().notEmpty().withMessage('Search query is required'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest
  ],
  searchBooks
);

/**
 * @route   GET /api/books/statistics/overview
 * @desc    Get books statistics
 * @access  Public
 */
router.get(
  '/statistics/overview',
  getBooksStatistics
);

/**
 * @route   GET /api/books/statistics/by-author
 * @desc    Get count by author
 * @access  Public
 */
router.get(
  '/statistics/by-author',
  getCountByAuthor
);

/**
 * @route   GET /api/books/slug/:slug
 * @desc    Get book by slug
 * @access  Public
 */
router.get(
  '/slug/:slug',
  [
    param('slug').trim().notEmpty().withMessage('Slug is required'),
    validateRequest
  ],
  getBookBySlug
);

/**
 * @route   GET /api/books/:id
 * @desc    Get single book by ID
 * @access  Public
 */
router.get(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    validateRequest
  ],
  getBookById
);

// ==================== PRIVATE ROUTES (USER) ====================

/**
 * @route   POST /api/books/:id/download
 * @desc    Track book download
 * @access  Private
 */
router.post(
  '/:id/download',
  auth,
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    validateRequest
  ],
  trackDownload
);

/**
 * @route   POST /api/books/:id/share
 * @desc    Track book share
 * @access  Private
 */
router.post(
  '/:id/share',
  auth,
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    validateRequest
  ],
  trackShare
);

/**
 * @route   POST /api/books/:id/rate
 * @desc    Rate a book
 * @access  Private
 */
router.post(
  '/:id/rate',
  auth,
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    validateRequest
  ],
  rateBook
);

// ==================== ADMIN ROUTES ====================

/**
 * @route   POST /api/books/admin
 * @desc    Add new book
 * @access  Private (Admin)
 */
router.post(
  '/admin',
  auth,
  checkRole('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('author').isIn(['srila_prabhupada', 'bhakti_vikas_swami', 'other']).withMessage('Invalid author'),
    body('authorName').trim().notEmpty().withMessage('Author name is required'),
    body('category').isIn([
      'philosophy', 'biography', 'scriptural', 'devotional', 
      'practical', 'children', 'youth', 'poetry', 'general'
    ]).withMessage('Invalid category'),
    body('language').isIn(['english', 'hindi', 'bengali', 'sanskrit', 'other']).withMessage('Invalid language'),
    body('formats').isArray({ min: 1 }).withMessage('At least one format is required'),
    body('coverImage').trim().notEmpty().withMessage('Cover image URL is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('isbn').optional().trim(),
    body('publisher').optional().trim(),
    body('publishYear').optional().isInt({ min: 1900, max: new Date().getFullYear() }).withMessage('Invalid publish year'),
    body('pages').optional().isInt({ min: 1 }).withMessage('Pages must be positive'),
    body('price.amount').optional().isFloat({ min: 0 }).withMessage('Price must be positive'),
    body('price.currency').optional().isIn(['INR', 'USD']).withMessage('Invalid currency'),
    validateRequest
  ],
  addBook
);

/**
 * @route   PUT /api/books/admin/:id
 * @desc    Update book
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('author').optional().isIn(['srila_prabhupada', 'bhakti_vikas_swami', 'other']).withMessage('Invalid author'),
    body('category').optional().isIn([
      'philosophy', 'biography', 'scriptural', 'devotional', 
      'practical', 'children', 'youth', 'poetry', 'general'
    ]).withMessage('Invalid category'),
    body('language').optional().isIn(['english', 'hindi', 'bengali', 'sanskrit', 'other']).withMessage('Invalid language'),
    body('formats').optional().isArray({ min: 1 }).withMessage('At least one format is required'),
    validateRequest
  ],
  updateBook
);

/**
 * @route   DELETE /api/books/admin/:id
 * @desc    Delete book
 * @access  Private (Admin)
 */
router.delete(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    validateRequest
  ],
  deleteBook
);

/**
 * @route   PUT /api/books/admin/:id/status
 * @desc    Update book status
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/status',
  auth,
  checkRole('admin'),
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    body('status').isIn(['available', 'out_of_stock', 'coming_soon']).withMessage('Invalid status'),
    validateRequest
  ],
  updateBookStatus
);

/**
 * @route   PUT /api/books/admin/:id/featured
 * @desc    Toggle featured status
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/featured',
  auth,
  checkRole('admin'),
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    validateRequest
  ],
  toggleFeatured
);

/**
 * @route   PUT /api/books/admin/:id/bestseller
 * @desc    Toggle bestseller status
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/bestseller',
  auth,
  checkRole('admin'),
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    validateRequest
  ],
  toggleBestseller
);

/**
 * @route   POST /api/books/admin/bulk-import
 * @desc    Bulk import books
 * @access  Private (Admin)
 */
router.post(
  '/admin/bulk-import',
  auth,
  checkRole('admin'),
  [
    body('books').isArray({ min: 1 }).withMessage('Books array is required with at least one book'),
    validateRequest
  ],
  bulkImportBooks
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Public Routes:
 * - GET    /api/books                          - All books with filters
 * - GET    /api/books/prabhupada               - Srila Prabhupada books
 * - GET    /api/books/bhakti-vikas             - BV Swami books
 * - GET    /api/books/category/:category       - Books by category
 * - GET    /api/books/featured                 - Featured books
 * - GET    /api/books/recommended              - Recommended books
 * - GET    /api/books/bestsellers              - Bestselling books
 * - GET    /api/books/popular                  - Popular books
 * - GET    /api/books/top-rated                - Top rated books
 * - GET    /api/books/new-releases             - New releases
 * - GET    /api/books/downloadable             - Downloadable books
 * - GET    /api/books/series/:seriesName       - Books by series
 * - GET    /api/books/search                   - Search books
 * - GET    /api/books/statistics/overview      - Statistics
 * - GET    /api/books/statistics/by-author     - Count by author
 * - GET    /api/books/slug/:slug               - Book by slug
 * - GET    /api/books/:id                      - Single book
 * 
 * Private Routes (User):
 * - POST   /api/books/:id/download             - Track download
 * - POST   /api/books/:id/share                - Track share
 * - POST   /api/books/:id/rate                 - Rate book
 * 
 * Admin Routes:
 * - POST   /api/books/admin                    - Add book
 * - PUT    /api/books/admin/:id                - Update book
 * - DELETE /api/books/admin/:id                - Delete book
 * - PUT    /api/books/admin/:id/status         - Update status
 * - PUT    /api/books/admin/:id/featured       - Toggle featured
 * - PUT    /api/books/admin/:id/bestseller     - Toggle bestseller
 * - POST   /api/books/admin/bulk-import        - Bulk import
 */