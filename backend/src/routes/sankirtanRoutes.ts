import express from 'express';
import {
  submitRequest,
  getMyRequests,
  getRequestDetails,
  updateRequest,
  cancelRequest,
  // Admin functions
  getAllRequests,
  reviewRequest,
  assignDevotees,
  scheduleProgram,
  submitFeedback,
  getStatistics,
  getPendingCount
} from '../controllers/sankirtanController';
import { auth } from '../middleware/auth';
import { checkRole } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * Sankirtan Routes
 * Handles home sankirtan program requests
 */

// ==================== PRIVATE ROUTES (USER) ====================

/**
 * @route   POST /api/sankirtan/request
 * @desc    Submit new sankirtan request
 * @access  Private (User)
 */
router.post(
  '/request',
  auth,
  [
    body('programType')
      .isIn([
        'harinam_sankirtan',
        'bhagavatam_class',
        'bhagavad_gita_class',
        'kirtan',
        'full_program',
        'festival_program',
        'other'
      ])
      .withMessage('Invalid program type'),
    body('preferredDate')
      .notEmpty()
      .withMessage('Preferred date is required')
      .isISO8601()
      .withMessage('Invalid date format')
      .custom((value) => {
        const date = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (date < today) {
          throw new Error('Preferred date cannot be in the past');
        }
        return true;
      }),
    body('preferredTime')
      .notEmpty()
      .withMessage('Preferred time is required')
      .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Time must be in HH:MM format (e.g., 18:00)'),
    body('alternateDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid alternate date format'),
    body('alternateTime')
      .optional()
      .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Alternate time must be in HH:MM format'),
    body('expectedAttendees')
      .isInt({ min: 5, max: 500 })
      .withMessage('Expected attendees must be between 5 and 500'),
    body('address.line1')
      .trim()
      .notEmpty()
      .withMessage('Address line 1 is required')
      .isLength({ max: 200 })
      .withMessage('Address line 1 must be less than 200 characters'),
    body('address.city')
      .trim()
      .notEmpty()
      .withMessage('City is required'),
    body('address.state')
      .trim()
      .notEmpty()
      .withMessage('State is required'),
    body('address.pincode')
      .trim()
      .matches(/^[0-9]{6}$/)
      .withMessage('Pincode must be 6 digits'),
    body('address.landmark')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Landmark must be less than 200 characters'),
    body('address.mapLink')
      .optional()
      .isURL()
      .withMessage('Invalid map link URL'),
    body('contactPerson.name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Contact person name cannot be empty'),
    body('contactPerson.mobileNumber')
      .optional()
      .matches(/^[0-9]{10}$/)
      .withMessage('Mobile number must be 10 digits'),
    body('contactPerson.alternateNumber')
      .optional()
      .matches(/^[0-9]{10}$/)
      .withMessage('Alternate number must be 10 digits'),
    body('requirements.prasadam')
      .optional()
      .isBoolean()
      .withMessage('Prasadam requirement must be boolean'),
    body('requirements.audioSystem')
      .optional()
      .isBoolean()
      .withMessage('Audio system requirement must be boolean'),
    body('requirements.projector')
      .optional()
      .isBoolean()
      .withMessage('Projector requirement must be boolean'),
    body('requirements.other')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Other requirements must be less than 500 characters'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes must be less than 1000 characters'),
    validateRequest
  ],
  submitRequest
);

/**
 * @route   GET /api/sankirtan/my-requests
 * @desc    Get user's sankirtan requests
 * @access  Private (User)
 */
router.get(
  '/my-requests',
  auth,
  [
    query('status')
      .optional()
      .isIn([
        'pending',
        'reviewed',
        'approved',
        'assigned',
        'scheduled',
        'confirmed',
        'in_progress',
        'completed',
        'cancelled',
        'rescheduled',
        'rejected'
      ])
      .withMessage('Invalid status'),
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
  getMyRequests
);

/**
 * @route   GET /api/sankirtan/requests/:id
 * @desc    Get single request details
 * @access  Private (User - own requests)
 */
router.get(
  '/requests/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid request ID'),
    validateRequest
  ],
  getRequestDetails
);

/**
 * @route   PUT /api/sankirtan/requests/:id
 * @desc    Update request details (before approval)
 * @access  Private (User - own requests)
 */
router.put(
  '/requests/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid request ID'),
    body('preferredDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid date format'),
    body('preferredTime')
      .optional()
      .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Time must be in HH:MM format'),
    body('expectedAttendees')
      .optional()
      .isInt({ min: 5, max: 500 })
      .withMessage('Expected attendees must be between 5 and 500'),
    body('address.pincode')
      .optional()
      .matches(/^[0-9]{6}$/)
      .withMessage('Pincode must be 6 digits'),
    validateRequest
  ],
  updateRequest
);

/**
 * @route   PUT /api/sankirtan/requests/:id/cancel
 * @desc    Cancel sankirtan request
 * @access  Private (User - own requests)
 */
router.put(
  '/requests/:id/cancel',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid request ID'),
    body('reason')
      .trim()
      .notEmpty()
      .withMessage('Cancellation reason is required')
      .isLength({ max: 500 })
      .withMessage('Reason must be less than 500 characters'),
    validateRequest
  ],
  cancelRequest
);

// ==================== ADMIN ROUTES ====================

/**
 * @route   GET /api/sankirtan/admin/requests
 * @desc    Get all sankirtan requests (Admin)
 * @access  Private (Admin)
 */
router.get(
  '/admin/requests',
  auth,
  checkRole('admin'),
  [
    query('status')
      .optional()
      .isIn([
        'pending',
        'reviewed',
        'approved',
        'assigned',
        'scheduled',
        'confirmed',
        'in_progress',
        'completed',
        'cancelled',
        'rescheduled',
        'rejected'
      ])
      .withMessage('Invalid status'),
    query('programType')
      .optional()
      .isIn([
        'harinam_sankirtan',
        'bhagavatam_class',
        'bhagavad_gita_class',
        'kirtan',
        'full_program',
        'festival_program',
        'other'
      ])
      .withMessage('Invalid program type'),
    query('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Invalid priority'),
    query('fromDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid from date format'),
    query('toDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid to date format'),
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
    validateRequest
  ],
  getAllRequests
);

/**
 * @route   PUT /api/sankirtan/admin/requests/:id/review
 * @desc    Approve/Reject request (Admin)
 * @access  Private (Admin)
 */
router.put(
  '/admin/requests/:id/review',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid request ID'),
    body('approved')
      .isBoolean()
      .withMessage('Approved status is required (true/false)'),
    body('rejectionReason')
      .if(body('approved').equals(false))
      .trim()
      .notEmpty()
      .withMessage('Rejection reason is required when rejecting')
      .isLength({ max: 500 })
      .withMessage('Rejection reason must be less than 500 characters'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes must be less than 1000 characters'),
    validateRequest
  ],
  reviewRequest
);

/**
 * @route   PUT /api/sankirtan/admin/requests/:id/assign
 * @desc    Assign devotees to request (Admin)
 * @access  Private (Admin)
 */
router.put(
  '/admin/requests/:id/assign',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid request ID'),
    body('devotees')
      .isArray({ min: 1, max: 10 })
      .withMessage('Devotees array is required (1-10 devotees)'),
    body('devotees.*.name')
      .trim()
      .notEmpty()
      .withMessage('Devotee name is required'),
    body('devotees.*.mobileNumber')
      .matches(/^[0-9]{10}$/)
      .withMessage('Devotee mobile number must be 10 digits'),
    body('devotees.*.role')
      .trim()
      .notEmpty()
      .withMessage('Devotee role is required')
      .isLength({ max: 100 })
      .withMessage('Role must be less than 100 characters'),
    validateRequest
  ],
  assignDevotees
);

/**
 * @route   PUT /api/sankirtan/admin/requests/:id/schedule
 * @desc    Schedule confirmed date (Admin)
 * @access  Private (Admin)
 */
router.put(
  '/admin/requests/:id/schedule',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid request ID'),
    body('confirmedDate')
      .notEmpty()
      .withMessage('Confirmed date is required')
      .isISO8601()
      .withMessage('Invalid date format'),
    body('confirmedTime')
      .notEmpty()
      .withMessage('Confirmed time is required')
      .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Time must be in HH:MM format'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes must be less than 1000 characters'),
    validateRequest
  ],
  scheduleProgram
);

/**
 * @route   PUT /api/sankirtan/admin/requests/:id/feedback
 * @desc    Submit program feedback (Admin)
 * @access  Private (Admin)
 */
router.put(
  '/admin/requests/:id/feedback',
  auth,
  checkRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid request ID'),
    body('attendanceCount')
      .isInt({ min: 0 })
      .withMessage('Attendance count must be non-negative integer'),
    body('programQuality')
      .isInt({ min: 1, max: 5 })
      .withMessage('Program quality rating must be between 1 and 5'),
    body('hostCooperation')
      .isInt({ min: 1, max: 5 })
      .withMessage('Host cooperation rating must be between 1 and 5'),
    body('audienceEngagement')
      .isInt({ min: 1, max: 5 })
      .withMessage('Audience engagement rating must be between 1 and 5'),
    body('devoteesBehavior')
      .isInt({ min: 1, max: 5 })
      .withMessage('Devotees behavior rating must be between 1 and 5'),
    body('wouldRecommend')
      .isBoolean()
      .withMessage('Would recommend must be boolean'),
    body('comments')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Comments must be less than 2000 characters'),
    validateRequest
  ],
  submitFeedback
);

/**
 * @route   GET /api/sankirtan/admin/statistics
 * @desc    Get sankirtan statistics (Admin)
 * @access  Private (Admin)
 */
router.get(
  '/admin/statistics',
  auth,
  checkRole('admin'),
  getStatistics
);

/**
 * @route   GET /api/sankirtan/admin/pending-count
 * @desc    Get pending requests count (Admin)
 * @access  Private (Admin)
 */
router.get(
  '/admin/pending-count',
  auth,
  checkRole('admin'),
  getPendingCount
);

// ==================== EXPORT ROUTER ====================

export default router;

/**
 * Route Summary:
 * 
 * Private Routes (User):
 * - POST   /api/sankirtan/request                  - Submit request
 * - GET    /api/sankirtan/my-requests              - Get user's requests
 * - GET    /api/sankirtan/requests/:id             - Get request details
 * - PUT    /api/sankirtan/requests/:id             - Update request
 * - PUT    /api/sankirtan/requests/:id/cancel      - Cancel request
 * 
 * Admin Routes:
 * - GET    /api/sankirtan/admin/requests           - Get all requests
 * - PUT    /api/sankirtan/admin/requests/:id/review  - Approve/Reject
 * - PUT    /api/sankirtan/admin/requests/:id/assign - Assign devotees
 * - PUT    /api/sankirtan/admin/requests/:id/schedule - Schedule date
 * - PUT    /api/sankirtan/admin/requests/:id/feedback - Submit feedback
 * - GET    /api/sankirtan/admin/statistics         - Get statistics
 * - GET    /api/sankirtan/admin/pending-count      - Pending count
 * 
 * 
 * Program Types:
 * - harinam_sankirtan      - Harinam Sankirtan
 * - bhagavatam_class       - Bhagavatam Class
 * - bhagavad_gita_class    - Bhagavad Gita Class
 * - kirtan                 - Kirtan only
 * - full_program           - Full program (Kirtan + Class + Prasadam)
 * - festival_program       - Festival program
 * - other                  - Other programs
 * 
 * 
 * Request Status Flow:
 * pending → reviewed → approved → assigned → scheduled → confirmed → in_progress → completed
 *                         ↓
 *                     rejected
 *                         ↓
 *                     cancelled / rescheduled
 * 
 * 
 * Priority Levels (Auto-calculated):
 * - urgent  - Within 3 days
 * - high    - Within 7 days
 * - medium  - Within 14 days
 * - low     - More than 14 days
 * 
 * 
 * Request Flow:
 * 
 * 1. User submits request
 *    POST /api/sankirtan/request
 *    → Status: pending
 *    → Reference number generated (SK-ABC123-XYZ)
 *    → SMS confirmation sent
 * 
 * 2. Admin reviews request
 *    PUT /api/sankirtan/admin/requests/:id/review
 *    → If approved: Status → approved
 *    → If rejected: Status → rejected (with reason)
 * 
 * 3. Admin assigns devotees
 *    PUT /api/sankirtan/admin/requests/:id/assign
 *    → Status: assigned
 *    → SMS sent to devotees
 * 
 * 4. Admin schedules date
 *    PUT /api/sankirtan/admin/requests/:id/schedule
 *    → Status: scheduled
 *    → Confirmed date & time set
 *    → SMS confirmation to user
 * 
 * 5. Program happens
 *    → Status: in_progress
 * 
 * 6. Admin submits feedback
 *    PUT /api/sankirtan/admin/requests/:id/feedback
 *    → Status: completed
 *    → Ratings and comments recorded
 * 
 * 
 * Reference Number Format:
 * SK-ABC123-XYZ
 * │  │      │
 * │  │      └── Random 3-char code
 * │  └────────── Timestamp-based code
 * └───────────── Sankirtan prefix
 * 
 * 
 * Devotee Assignment Structure:
 * [
 *   {
 *     "name": "Prabhu Das",
 *     "mobileNumber": "9876543210",
 *     "role": "Speaker"
 *   },
 *   {
 *     "name": "Radha Devi",
 *     "mobileNumber": "9876543211",
 *     "role": "Kirtan Leader"
 *   }
 * ]
 * 
 * 
 * Requirements:
 * - prasadam       - Host wants prasadam distribution
 * - audioSystem    - Audio system needed
 * - projector      - Projector needed
 * - other          - Other specific requirements
 * 
 * 
 * Feedback Ratings (1-5):
 * - programQuality      - Overall program quality
 * - hostCooperation     - Host's cooperation
 * - audienceEngagement  - Audience participation
 * - devoteesBehavior    - Devotees' conduct
 * - wouldRecommend      - Would recommend (boolean)
 */