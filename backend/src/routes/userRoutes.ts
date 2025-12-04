import express from 'express';
import { auth } from '../middleware/auth';
import { validateRequest } from '../middleware/validator';
import { body, param, query } from 'express-validator';

const router = express.Router();

/**
 * User Routes
 * Handles user profile and account management
 * 
 * Note: Authentication routes are in authRoutes.ts
 */

// ==================== PROFILE MANAGEMENT ====================

/**
 * @route   GET /api/users/profile
 * @desc    Get user profile
 * @access  Private (User)
 */
router.get(
  '/profile',
  auth,
  async (req: any, res: any, next: any) => {
    try {
      const User = require('../models/User').default;
      const user = await User.findById(req.user.id).select('-password -otp -otpExpiry');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: user.getPublicProfile()
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private (User)
 */
router.put(
  '/profile',
  auth,
  [
    body('fullName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),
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
    body('address.line1')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Address line 1 must be less than 200 characters'),
    body('address.city')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('City cannot be empty'),
    body('address.state')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('State cannot be empty'),
    body('address.pincode')
      .optional()
      .matches(/^[0-9]{6}$/)
      .withMessage('Pincode must be 6 digits'),
    body('profilePicture')
      .optional()
      .isURL()
      .withMessage('Invalid profile picture URL'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const User = require('../models/User').default;
      const user = await User.findById(req.user.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      const updates = req.body;
      Object.keys(updates).forEach(key => {
        if (key === 'address' && updates.address) {
          user.address = { ...user.address, ...updates.address };
        } else {
          user[key] = updates[key];
        }
      });
      
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: user.getPublicProfile()
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   PUT /api/users/password
 * @desc    Change user password
 * @access  Private (User)
 */
router.put(
  '/password',
  auth,
  [
    body('currentPassword')
      .trim()
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const User = require('../models/User').default;
      const { currentPassword, newPassword } = req.body;
      
      const user = await User.findById(req.user.id).select('+password');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      // Check if user has password (might be Google login only)
      if (!user.password) {
        return res.status(400).json({
          success: false,
          message: 'Cannot change password for Google login accounts'
        });
      }
      
      const isMatch = await user.comparePassword(currentPassword);
      
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }
      
      user.password = newPassword;
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   PUT /api/users/preferences
 * @desc    Update user preferences
 * @access  Private (User)
 */
router.put(
  '/preferences',
  auth,
  [
    body('language')
      .optional()
      .isIn(['en', 'hi'])
      .withMessage('Language must be en or hi'),
    body('notificationsEnabled')
      .optional()
      .isBoolean()
      .withMessage('Notifications enabled must be boolean'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const User = require('../models/User').default;
      const user = await User.findById(req.user.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      const { language, notificationsEnabled } = req.body;
      
      if (language !== undefined) user.language = language;
      if (notificationsEnabled !== undefined) user.notificationsEnabled = notificationsEnabled;
      
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'Preferences updated successfully',
        data: {
          language: user.language,
          notificationsEnabled: user.notificationsEnabled
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   DELETE /api/users/account
 * @desc    Delete user account (soft delete)
 * @access  Private (User)
 */
router.delete(
  '/account',
  auth,
  [
    body('password')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Password cannot be empty'),
    body('reason')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Reason must be less than 500 characters'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const User = require('../models/User').default;
      const { password, reason } = req.body;
      
      const user = await User.findById(req.user.id).select('+password');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      // If user has password, verify it
      if (user.password) {
        if (!password) {
          return res.status(400).json({
            success: false,
            message: 'Password is required to delete account'
          });
        }
        
        const isMatch = await user.comparePassword(password);
        
        if (!isMatch) {
          return res.status(401).json({
            success: false,
            message: 'Password is incorrect'
          });
        }
      }
      
      // Soft delete
      user.isActive = false;
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'Account deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/users/statistics
 * @desc    Get user's activity statistics
 * @access  Private (User)
 */
router.get(
  '/statistics',
  auth,
  async (req: any, res: any, next: any) => {
    try {
      const User = require('../models/User').default;
      const Coupon = require('../models/Coupon').default;
      const SankirtanRequest = require('../models/SankirtanRequest').default;
      
      const user = await User.findById(req.user.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      // Get coupon statistics
      const totalCoupons = await Coupon.countDocuments({ user: req.user.id });
      const activeCoupons = await Coupon.countDocuments({ 
        user: req.user.id, 
        status: 'active',
        expiryTime: { $gte: new Date() }
      });
      const usedCoupons = await Coupon.countDocuments({ 
        user: req.user.id, 
        status: 'used'
      });
      
      // Get sankirtan statistics
      const totalSankirtanRequests = await SankirtanRequest.countDocuments({ user: req.user.id });
      const pendingSankirtanRequests = await SankirtanRequest.countDocuments({ 
        user: req.user.id, 
        status: 'pending'
      });
      const completedSankirtanRequests = await SankirtanRequest.countDocuments({ 
        user: req.user.id, 
        status: 'completed'
      });
      
      res.status(200).json({
        success: true,
        data: {
          profile: {
            completionPercentage: user.profileCompletionPercentage,
            isVerified: user.isVerified
          },
          coupons: {
            total: totalCoupons,
            active: activeCoupons,
            used: usedCoupons
          },
          sankirtanRequests: {
            total: totalSankirtanRequests,
            pending: pendingSankirtanRequests,
            completed: completedSankirtanRequests
          },
          activity: {
            totalCouponsGenerated: user.totalCouponsGenerated,
            totalEventsAttended: user.totalEventsAttended,
            totalDonations: user.totalDonations
          },
          gitaProgress: user.gitaProgress || {
            lastReadChapter: 0,
            lastReadVerse: 0,
            completedChapters: [],
            totalVersesRead: 0,
            favorites: []
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/users/activity
 * @desc    Get user's recent activity
 * @access  Private (User)
 */
router.get(
  '/activity',
  auth,
  [
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    validateRequest
  ],
  async (req: any, res: any, next: any) => {
    try {
      const Coupon = require('../models/Coupon').default;
      const SankirtanRequest = require('../models/SankirtanRequest').default;
      const { limit = 20 } = req.query;
      
      // Get recent coupons
      const recentCoupons = await Coupon.find({ user: req.user.id })
        .populate('festival', 'name festivalDate')
        .sort({ generatedAt: -1 })
        .limit(Number(limit));
      
      // Get recent sankirtan requests
      const recentSankirtanRequests = await SankirtanRequest.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .limit(Number(limit));
      
      res.status(200).json({
        success: true,
        data: {
          recentCoupons,
          recentSankirtanRequests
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
 * Profile Management:
 * - GET    /api/users/profile           - Get user profile
 * - PUT    /api/users/profile           - Update profile
 * - PUT    /api/users/password          - Change password
 * - PUT    /api/users/preferences       - Update preferences
 * - DELETE /api/users/account           - Delete account (soft)
 * 
 * Activity & Statistics:
 * - GET    /api/users/statistics        - Get activity statistics
 * - GET    /api/users/activity          - Get recent activity
 * 
 * 
 * Profile Fields:
 * - fullName
 * - dateOfBirth
 * - gender (male/female/other)
 * - occupation
 * - email
 * - mobileNumber (cannot be changed here)
 * - address (line1, line2, line3, line4, city, state, pincode)
 * - profilePicture
 * 
 * 
 * Preferences:
 * - language (en/hi)
 * - notificationsEnabled (boolean)
 * 
 * 
 * Statistics Include:
 * - Profile completion percentage
 * - Total/active/used coupons
 * - Total/pending/completed sankirtan requests
 * - Total events attended
 * - Total donations
 * - Gita reading progress
 * 
 * 
 * Password Change:
 * - Requires current password
 * - New password min 6 characters
 * - Cannot change password for Google-only accounts
 * 
 * 
 * Account Deletion:
 * - Soft delete (isActive = false)
 * - Requires password confirmation
 * - Optional reason for deletion
 * - Can be restored by admin*/