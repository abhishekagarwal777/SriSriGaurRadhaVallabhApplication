import { Request, Response, NextFunction } from 'express';
import { uploadProfilePicture, deleteImageByUrl } from '../services/cloudinaryService';
import User from '../models/User';
import Coupon from '../models/Coupon';
import SankirtanRequest from '../models/SankirtanRequest';
import Notification from '../models/Notification';

/**
 * User Controller
 * Handles user profile and settings operations:
 * - Profile management (view, update)
 * - Settings (language, notifications)
 * - Activity history
 * - Preferences
 */

// ==================== PROFILE MANAGEMENT ====================

/**
 * @desc    Get user profile
 * @route   GET /api/users/profile
 * @access  Private (User)
 */
export const getUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.user?.id).select('-password -otp -otpExpiry');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        profileCompletion: {
          percentage: user.profileCompletionPercentage,
          isComplete: user.isProfileComplete
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private (User)
 */
export const updateUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      fullName,
      dateOfBirth,
      gender,
      occupation,
      email,
      address,
      profilePicture
    } = req.body;
    
    const user = await User.findById(req.user?.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    // Update fields
    if (fullName !== undefined) user.fullName = fullName;
    if (dateOfBirth !== undefined) user.dateOfBirth = new Date(dateOfBirth);
    if (gender !== undefined) user.gender = gender;
    if (occupation !== undefined) user.occupation = occupation;
    if (email !== undefined) user.email = email;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;
    
    if (address) {
      if (address.line1 !== undefined) user.address.line1 = address.line1;
      if (address.line2 !== undefined) user.address.line2 = address.line2;
      if (address.line3 !== undefined) user.address.line3 = address.line3;
      if (address.line4 !== undefined) user.address.line4 = address.line4;
      if (address.city !== undefined) user.address.city = address.city;
      if (address.state !== undefined) user.address.state = address.state;
      if (address.pincode !== undefined) user.address.pincode = address.pincode;
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: user.getPublicProfile(),
        profileCompletion: {
          percentage: user.profileCompletionPercentage,
          isComplete: user.isProfileComplete
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update mobile number
 * @route   PUT /api/users/mobile-number
 * @access  Private (User)
 */
export const updateMobileNumber = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { mobileNumber, otp } = req.body;
    
    // Validation
    if (!mobileNumber || !otp) {
      res.status(400).json({
        success: false,
        message: 'Mobile number and OTP are required'
      });
      return;
    }
    
    const user = await User.findById(req.user?.id).select('+otp +otpExpiry');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    // Verify OTP
    if (!user.isOTPValid(otp)) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
      return;
    }
    
    // Check if mobile number already exists
    const existingUser = await User.findOne({ mobileNumber });
    
    if (existingUser && existingUser._id.toString() !== user._id.toString()) {
      res.status(400).json({
        success: false,
        message: 'Mobile number already registered with another account'
      });
      return;
    }
    
    // Update mobile number
    user.mobileNumber = mobileNumber;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Mobile number updated successfully',
      data: user.getPublicProfile()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update password
 * @route   PUT /api/users/password
 * @access  Private (User)
 */
export const updatePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Validation
    if (!newPassword) {
      res.status(400).json({
        success: false,
        message: 'New password is required'
      });
      return;
    }
    
    if (newPassword.length < 6) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
      return;
    }
    
    const user = await User.findById(req.user?.id).select('+password');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    // If user has existing password, verify current password
    if (user.password) {
      if (!currentPassword) {
        res.status(400).json({
          success: false,
          message: 'Current password is required'
        });
        return;
      }
      
      const isMatch = await user.comparePassword(currentPassword);
      
      if (!isMatch) {
        res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
        return;
      }
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user account
 * @route   DELETE /api/users/account
 * @access  Private (User)
 */
export const deleteAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { password, reason } = req.body;
    
    const user = await User.findById(req.user?.id).select('+password');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    // Verify password if user has one
    if (user.password) {
      if (!password) {
        res.status(400).json({
          success: false,
          message: 'Password is required to delete account'
        });
        return;
      }
      
      const isMatch = await user.comparePassword(password);
      
      if (!isMatch) {
        res.status(401).json({
          success: false,
          message: 'Incorrect password'
        });
        return;
      }
    }
    
    // Soft delete - deactivate account
    user.isActive = false;
    await user.save();
    
    // TODO: Optionally delete or anonymize user data
    // - Cancel active coupons
    // - Remove from sankirtan requests
    // - etc.
    
    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// ==================== SETTINGS & PREFERENCES ====================

/**
 * @desc    Get user settings
 * @route   GET /api/users/settings
 * @access  Private (User)
 */
export const getUserSettings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.user?.id).select('language notificationsEnabled');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: {
        language: user.language,
        notificationsEnabled: user.notificationsEnabled
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update language preference
 * @route   PUT /api/users/settings/language
 * @access  Private (User)
 */
export const updateLanguage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { language } = req.body;
    
    // Validation
    if (!language || !['en', 'hi'].includes(language)) {
      res.status(400).json({
        success: false,
        message: 'Invalid language. Must be "en" or "hi"'
      });
      return;
    }
    
    const user = await User.findById(req.user?.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    user.language = language;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Language preference updated successfully',
      data: {
        language: user.language
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle notifications
 * @route   PUT /api/users/settings/notifications
 * @access  Private (User)
 */
export const toggleNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { enabled } = req.body;
    
    // Validation
    if (typeof enabled !== 'boolean') {
      res.status(400).json({
        success: false,
        message: 'Invalid value. Must be boolean'
      });
      return;
    }
    
    const user = await User.findById(req.user?.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    user.notificationsEnabled = enabled;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: `Notifications ${enabled ? 'enabled' : 'disabled'} successfully`,
      data: {
        notificationsEnabled: user.notificationsEnabled
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==================== ACTIVITY & HISTORY ====================

/**
 * @desc    Get user activity summary
 * @route   GET /api/users/activity
 * @access  Private (User)
 */
export const getUserActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.id);
    
    // Get activity counts
    const [
      totalCoupons,
      activeCoupons,
      usedCoupons,
      totalSankirtanRequests,
      pendingSankirtanRequests,
      completedSankirtanRequests
    ] = await Promise.all([
      Coupon.countDocuments({ user: userId }),
      Coupon.countDocuments({ 
        user: userId, 
        status: 'active',
        expiryTime: { $gte: new Date() }
      }),
      Coupon.countDocuments({ user: userId, status: 'used' }),
      SankirtanRequest.countDocuments({ user: userId }),
      SankirtanRequest.countDocuments({ user: userId, status: 'pending' }),
      SankirtanRequest.countDocuments({ user: userId, status: 'completed' })
    ]);
    
    // Get recent activity
    const [recentCoupons, recentSankirtanRequests] = await Promise.all([
      Coupon.getUserCoupons(userId, 5),
      SankirtanRequest.getUserRequests(userId, 5)
    ]);
    
    res.status(200).json({
      success: true,
      data: {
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
        recentActivity: {
          coupons: recentCoupons.slice(0, 5).map(c => c.getPublicData()),
          sankirtanRequests: recentSankirtanRequests.slice(0, 5)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's coupons history
 * @route   GET /api/users/activity/coupons
 * @access  Private (User)
 */
export const getCouponsHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const query: any = { user: new mongoose.Types.ObjectId(req.user!.id) };
    if (status) query.status = status;
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const coupons = await Coupon.find(query)
      .populate('festival', 'name festivalDate thumbnailImage')
      .sort({ generatedAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Coupon.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: coupons.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: coupons.map(c => c.getPublicData())
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's sankirtan requests history
 * @route   GET /api/users/activity/sankirtan-requests
 * @access  Private (User)
 */
export const getSankirtanRequestsHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const query: any = { user: new mongoose.Types.ObjectId(req.user!.id) };
    if (status) query.status = status;
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const requests = await SankirtanRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await SankirtanRequest.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: requests.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// ==================== NOTIFICATIONS ====================

/**
 * @desc    Get user notifications
 * @route   GET /api/users/notifications
 * @access  Private (User)
 */
export const getUserNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const notifications = await Notification.getUserNotifications(
      new mongoose.Types.ObjectId(req.user!.id),
      Number(limit)
    ).skip(skip);
    
    const total = await Notification.countDocuments({
      $or: [
        { 'targetAudience.allUsers': true },
        { 'targetAudience.userIds': new mongoose.Types.ObjectId(req.user!.id) }
      ],
      isVisible: true,
      showInInbox: true
    });
    
    res.status(200).json({
      success: true,
      count: notifications.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get unread notifications count
 * @route   GET /api/users/notifications/unread-count
 * @access  Private (User)
 */
export const getUnreadNotificationsCount = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const count = await Notification.getUnreadCount(new mongoose.Types.ObjectId(req.user!.id));
    
    res.status(200).json({
      success: true,
      data: {
        unreadCount: count
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark notification as read
 * @route   PUT /api/users/notifications/:id/read
 * @access  Private (User)
 */
export const markNotificationAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findById(id);
    
    if (!notification) {
      res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
      return;
    }
    
    await notification.markAsRead(new mongoose.Types.ObjectId(req.user!.id));
    
    res.status(200).json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all notifications as read
 * @route   PUT /api/users/notifications/mark-all-read
 * @access  Private (User)
 */
export const markAllNotificationsAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const count = await Notification.markAllAsRead(new mongoose.Types.ObjectId(req.user!.id));
    
    res.status(200).json({
      success: true,
      message: `${count} notification(s) marked as read`
    });
  } catch (error) {
    next(error);
  }
};

// ==================== EXPORT ALL CONTROLLERS ====================

export default {
  // Profile Management
  getUserProfile,
  updateUserProfile,
  updateMobileNumber,
  updatePassword,
  deleteAccount,
  
  // Settings & Preferences
  getUserSettings,
  updateLanguage,
  toggleNotifications,
  
  // Activity & History
  getUserActivity,
  getCouponsHistory,
  getSankirtanRequestsHistory,
  
  // Notifications
  getUserNotifications,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead
};

/**
 * USAGE IN ROUTES:
 * 
 * import userController from './controllers/userController';
 * 
 * // Profile Management
 * router.get('/profile', auth, userController.getUserProfile);
 * router.put('/profile', auth, userController.updateUserProfile);
 * router.put('/mobile-number', auth, userController.updateMobileNumber);
 * router.put('/password', auth, userController.updatePassword);
 * router.delete('/account', auth, userController.deleteAccount);
 * 
 * // Settings & Preferences
 * router.get('/settings', auth, userController.getUserSettings);
 * router.put('/settings/language', auth, userController.updateLanguage);
 * router.put('/settings/notifications', auth, userController.toggleNotifications);
 * 
 * // Activity & History
 * router.get('/activity', auth, userController.getUserActivity);
 * router.get('/activity/coupons', auth, userController.getCouponsHistory);
 * router.get('/activity/sankirtan-requests', auth, userController.getSankirtanRequestsHistory);
 * 
 * // Notifications
 * router.get('/notifications', auth, userController.getUserNotifications);
 * router.get('/notifications/unread-count', auth, userController.getUnreadNotificationsCount);
 * router.put('/notifications/:id/read', auth, userController.markNotificationAsRead);
 * router.put('/notifications/mark-all-read', auth, userController.markAllNotificationsAsRead);
 */