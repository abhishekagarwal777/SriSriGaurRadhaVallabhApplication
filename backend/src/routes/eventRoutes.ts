import express from 'express';
import {
  getAllEvents,
  getUpcomingEvents,
  getTodaysEvents,
  getEventsByType,
  getFeaturedEvents,
  getMonthlyCalendar,
  getEventBySlug,
  getEventById,
  searchEvents,
  getRecurringEvents,
  getEventsWithRegistration,
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  trackShare,
  getEventStatistics,
  // Admin functions
  createEvent,
  updateEvent,
  deleteEvent,
  cancelEvent,
  rescheduleEvent,
  markAttendance,
  getEventRegistrations,
  toggleFeatured
} from '../controllers/eventController';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Event Routes
 * Handles temple events and programs
 */

// ==================== PUBLIC ROUTES ====================

/**
 * @route   GET /api/events
 * @desc    Get all events with filters
 * @access  Public
 */
router.get(
  '/',
  [
    query('type')
      .optional()
      .isIn([
        'sunday_program',
        'saturday_youth',
        'ekadashi',
        'guest_lecture',
        'bhagavatam_class',
        'bhagavad_gita_class',
        'kirtan_night',
        'harinam_sankirtan',
        'prasadam_distribution',
        'temple_tour',
        'workshop',
        'retreat',
        'special_program'
      ])
      .withMessage('Invalid event type'),
    query('status')
      .optional()
      .isIn(['scheduled', 'ongoing', 'completed', 'cancelled', 'postponed'])
      .withMessage('Invalid status'),
    query('fromDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid from date format'),
    query('toDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid to date format'),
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
  getAllEvents
);

/**
 * @route   GET /api/events/upcoming
 * @desc    Get upcoming events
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
  getUpcomingEvents
);

/**
 * @route   GET /api/events/today
 * @desc    Get today's events
 * @access  Public
 */
router.get(
  '/today',
  getTodaysEvents
);

/**
 * @route   GET /api/events/type/:type
 * @desc    Get events by type
 * @access  Public
 */
router.get(
  '/type/:type',
  [
    param('type')
      .isIn([
        'sunday_program',
        'saturday_youth',
        'ekadashi',
        'guest_lecture',
        'bhagavatam_class',
        'bhagavad_gita_class',
        'kirtan_night',
        'harinam_sankirtan',
        'prasadam_distribution',
        'temple_tour',
        'workshop',
        'retreat',
        'special_program'
      ])
      .withMessage('Invalid event type'),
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
  getEventsByType
);

/**
 * @route   GET /api/events/featured
 * @desc    Get featured events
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
  getFeaturedEvents
);

/**
 * @route   GET /api/events/calendar/:year/:month
 * @desc    Get monthly calendar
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
  getMonthlyCalendar
);

/**
 * @route   GET /api/events/recurring
 * @desc    Get recurring events
 * @access  Public
 */
router.get(
  '/recurring',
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
  getRecurringEvents
);

/**
 * @route   GET /api/events/registration-open
 * @desc    Get events with registration open
 * @access  Public
 */
router.get(
  '/registration-open',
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
  getEventsWithRegistration
);

/**
 * @route   GET /api/events/search
 * @desc    Search events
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
  searchEvents
);

/**
 * @route   GET /api/events/statistics/overview
 * @desc    Get event statistics
 * @access  Public
 */
router.get(
  '/statistics/overview',
  getEventStatistics
);

/**
 * @route   GET /api/events/slug/:slug
 * @desc    Get event by slug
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
  getEventBySlug
);

/**
 * @route   GET /api/events/:id
 * @desc    Get single event by ID
 * @access  Public
 */
router.get(
  '/:id',
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    validateRequest
  ],
  getEventById
);

// ==================== PRIVATE ROUTES (USER) ====================

/**
 * @route   POST /api/events/:id/register
 * @desc    Register for event
 * @access  Private (User)
 */
router.post(
  '/:id/register',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Notes must be less than 500 characters'),
    body('attendees')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Attendees must be between 1 and 10'),
    validateRequest
  ],
  registerForEvent
);

/**
 * @route   DELETE /api/events/:id/register
 * @desc    Cancel event registration
 * @access  Private (User)
 */
router.delete(
  '/:id/register',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    validateRequest
  ],
  cancelRegistration
);

/**
 * @route   GET /api/events/my-registrations
 * @desc    Get user's registered events
 * @access  Private (User)
 */
router.get(
  '/my-registrations',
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
  getMyRegistrations
);

/**
 * @route   POST /api/events/:id/share
 * @desc    Track event share
 * @access  Private (User)
 */
router.post(
  '/:id/share',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    validateRequest
  ],
  trackShare
);

// ==================== ADMIN ROUTES ====================

/**
 * @route   POST /api/events/admin
 * @desc    Create new event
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
      .isLength({ max: 200 })
      .withMessage('Title must be less than 200 characters'),
    body('titleHindi')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title (Hindi) must be less than 200 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ max: 2000 })
      .withMessage('Description must be less than 2000 characters'),
    body('eventType')
      .isIn([
        'sunday_program',
        'saturday_youth',
        'ekadashi',
        'guest_lecture',
        'bhagavatam_class',
        'bhagavad_gita_class',
        'kirtan_night',
        'harinam_sankirtan',
        'prasadam_distribution',
        'temple_tour',
        'workshop',
        'retreat',
        'special_program'
      ])
      .withMessage('Invalid event type'),
    body('startDate')
      .notEmpty()
      .withMessage('Start date is required')
      .isISO8601()
      .withMessage('Invalid start date format'),
    body('endDate')
      .notEmpty()
      .withMessage('End date is required')
      .isISO8601()
      .withMessage('Invalid end date format')
      .custom((value, { req }) => {
        if (new Date(value) < new Date(req.body.startDate)) {
          throw new Error('End date must be after start date');
        }
        return true;
      }),
    body('recurrencePattern')
      .optional()
      .isIn(['none', 'daily', 'weekly', 'biweekly', 'monthly', 'yearly'])
      .withMessage('Invalid recurrence pattern'),
    body('registrationSettings.isRegistrationRequired')
      .optional()
      .isBoolean()
      .withMessage('isRegistrationRequired must be boolean'),
    body('registrationSettings.maxCapacity')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Max capacity must be positive'),
    validateRequest
  ],
  createEvent
);

/**
 * @route   PUT /api/events/admin/:id
 * @desc    Update event
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title must be less than 200 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Description must be less than 2000 characters'),
    body('startDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid start date format'),
    body('endDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid end date format'),
    validateRequest
  ],
  updateEvent
);

/**
 * @route   DELETE /api/events/admin/:id
 * @desc    Delete event
 * @access  Private (Admin)
 */
router.delete(
  '/admin/:id',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    validateRequest
  ],
  deleteEvent
);

/**
 * @route   PUT /api/events/admin/:id/cancel
 * @desc    Cancel event
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/cancel',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    body('reason')
      .trim()
      .notEmpty()
      .withMessage('Cancellation reason is required')
      .isLength({ max: 500 })
      .withMessage('Reason must be less than 500 characters'),
    validateRequest
  ],
  cancelEvent
);

/**
 * @route   PUT /api/events/admin/:id/reschedule
 * @desc    Reschedule event
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/reschedule',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    body('newStartDate')
      .notEmpty()
      .withMessage('New start date is required')
      .isISO8601()
      .withMessage('Invalid start date format'),
    body('newEndDate')
      .notEmpty()
      .withMessage('New end date is required')
      .isISO8601()
      .withMessage('Invalid end date format')
      .custom((value, { req }) => {
        if (new Date(value) < new Date(req.body.newStartDate)) {
          throw new Error('End date must be after start date');
        }
        return true;
      }),
    body('reason')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Reason must be less than 500 characters'),
    validateRequest
  ],
  rescheduleEvent
);

/**
 * @route   PUT /api/events/admin/:id/attendance
 * @desc    Mark attendance
 * @access  Private (Admin)
 */
router.put(
  '/admin/:id/attendance',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    body('userId')
      .isMongoId()
      .withMessage('Valid user ID is required'),
    validateRequest
  ],
  markAttendance
);

/**
 * @route   GET /api/events/admin/:id/registrations
 * @desc    Get event registrations
 * @access  Private (Admin)
 */
router.get(
  '/admin/:id/registrations',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid event ID'),
    validateRequest
  ],
  getEventRegistrations
);

/**
 * @route   PUT /api/events/admin/:id/featured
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
      .withMessage('Invalid event ID'),
    validateRequest
  ],
  toggleFeatured
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Public Routes:
 * - GET    /api/events                         - All events with filters
 * - GET    /api/events/upcoming                - Upcoming events
 * - GET    /api/events/today                   - Today's events
 * - GET    /api/events/type/:type              - Events by type
 * - GET    /api/events/featured                - Featured events
 * - GET    /api/events/calendar/:year/:month   - Monthly calendar
 * - GET    /api/events/recurring               - Recurring events
 * - GET    /api/events/registration-open       - Events with open registration
 * - GET    /api/events/search                  - Search events
 * - GET    /api/events/statistics/overview     - Statistics
 * - GET    /api/events/slug/:slug              - Event by slug
 * - GET    /api/events/:id                     - Single event
 * 
 * Private Routes (User):
 * - POST   /api/events/:id/register            - Register for event
 * - DELETE /api/events/:id/register            - Cancel registration
 * - GET    /api/events/my-registrations        - User's registered events
 * - POST   /api/events/:id/share               - Track share
 * 
 * Admin Routes:
 * - POST   /api/events/admin                   - Create event
 * - PUT    /api/events/admin/:id               - Update event
 * - DELETE /api/events/admin/:id               - Delete event
 * - PUT    /api/events/admin/:id/cancel        - Cancel event
 * - PUT    /api/events/admin/:id/reschedule    - Reschedule event
 * - PUT    /api/events/admin/:id/attendance    - Mark attendance
 * - GET    /api/events/admin/:id/registrations - Get registrations
 * - PUT    /api/events/admin/:id/featured      - Toggle featured
 * 
 * 
 * Event Types:
 * - sunday_program         - Sunday Satsang (Weekly)
 * - saturday_youth         - Saturday Youth Program (Weekly)
 * - ekadashi              - Ekadashi Programs (Monthly, 2x)
 * - guest_lecture         - Special guest speakers
 * - bhagavatam_class      - Srimad Bhagavatam classes
 * - bhagavad_gita_class   - Bhagavad Gita classes
 * - kirtan_night          - Special kirtan nights
 * - harinam_sankirtan     - Street kirtan
 * - prasadam_distribution - Community prasadam
 * - temple_tour           - Guided temple tours
 * - workshop              - Workshops & seminars
 * - retreat               - Spiritual retreats
 * - special_program       - Other special programs
 * 
 * 
 * Recurrence Patterns:
 * - none       - One-time event
 * - daily      - Daily activities
 * - weekly     - Weekly programs (Sunday, Saturday)
 * - biweekly   - Every 2 weeks
 * - monthly    - Monthly programs (Ekadashi)
 * - yearly     - Annual events
 * 
 * 
 * Registration Flow:
 * 1. User views event: GET /api/events/:id
 * 2. User registers: POST /api/events/:id/register
 *    - Check capacity
 *    - Check registration deadline
 *    - Send confirmation SMS
 *    - Send push notification
 * 3. User attends event
 * 4. Admin marks attendance: PUT /api/events/admin/:id/attendance
 * 
 * 
 * Event Status Flow:
 * scheduled → ongoing → completed
 *     ↓
 * cancelled / postponed
 */