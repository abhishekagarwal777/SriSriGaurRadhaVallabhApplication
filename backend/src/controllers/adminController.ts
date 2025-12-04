import { Request, Response, NextFunction } from 'express';
import Admin, { AdminRole } from '../models/Admin';
import Coupon from '../models/Coupon';
import Festival from '../models/Festival';
import Darshan from '../models/Darshan';
import Event from '../models/Event';
import User from '../models/User';
import SankirtanRequest from '../models/SankirtanRequest';
import Lecture from '../models/Lecture';
import Book from '../models/Book';
import Notification from '../models/Notification';

/**
 * Admin Controller
 * Handles admin-specific operations:
 * - Admin CRUD operations
 * - Dashboard statistics
 * - User management
 * - Content management
 * - QR code scanning
 * - Reports and analytics
 */

// ==================== ADMIN MANAGEMENT ====================

/**
 * @desc    Get current admin profile
 * @route   GET /api/admin/profile
 * @access  Private (Admin)
 */
export const getAdminProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const admin = await Admin.findById(req.user?.id).select('-password');
    
    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: admin.getPublicProfile()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update admin profile
 * @route   PUT /api/admin/profile
 * @access  Private (Admin)
 */
export const updateAdminProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, mobileNumber, profilePicture } = req.body;
    
    const admin = await Admin.findById(req.user?.id);
    
    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
      return;
    }
    
    // Update fields
    if (name) admin.name = name;
    if (email) admin.email = email;
    if (mobileNumber) admin.mobileNumber = mobileNumber;
    if (profilePicture) admin.profilePicture = profilePicture;
    
    await admin.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: admin.getPublicProfile()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change admin password
 * @route   PUT /api/admin/change-password
 * @access  Private (Admin)
 */
export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Validation
    if (!currentPassword || !newPassword) {
      res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
      return;
    }
    
    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters'
      });
      return;
    }
    
    // Get admin with password
    const admin = await Admin.findById(req.user?.id).select('+password');
    
    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
      return;
    }
    
    // Check current password
    const isMatch = await admin.comparePassword(currentPassword);
    
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
      return;
    }
    
    // Update password
    admin.password = newPassword;
    await admin.save();
    
    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all admins
 * @route   GET /api/admin/list
 * @access  Private (Super Admin)
 */
export const getAllAdmins = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { role, isActive, page = 1, limit = 20 } = req.query;
    
    const query: any = {};
    
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const admins = await Admin.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('createdBy', 'name email');
    
    const total = await Admin.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: admins.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: admins.map(admin => admin.getPublicProfile())
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new admin
 * @route   POST /api/admin/create
 * @access  Private (Super Admin)
 */
export const createAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, mobileNumber, password, role } = req.body;
    
    // Validation
    if (!name || !email || !mobileNumber || !password || !role) {
      res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
      return;
    }
    
    // Check if admin exists
    const existingAdmin = await Admin.findByEmail(email);
    
    if (existingAdmin) {
      res.status(400).json({
        success: false,
        message: 'Admin with this email already exists'
      });
      return;
    }
    
    // Create admin
    const admin = await Admin.create({
      name,
      email,
      mobileNumber,
      password,
      role,
      createdBy: req.user?.id
    });
    
    res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      data: admin.getPublicProfile()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update admin
 * @route   PUT /api/admin/:id
 * @access  Private (Super Admin)
 */
export const updateAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, email, mobileNumber, role, isActive } = req.body;
    
    const admin = await Admin.findById(id);
    
    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
      return;
    }
    
    // Update fields
    if (name) admin.name = name;
    if (email) admin.email = email;
    if (mobileNumber) admin.mobileNumber = mobileNumber;
    if (role) admin.role = role;
    if (isActive !== undefined) admin.isActive = isActive;
    
    await admin.save();
    
    res.status(200).json({
      success: true,
      message: 'Admin updated successfully',
      data: admin.getPublicProfile()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete admin (soft delete)
 * @route   DELETE /api/admin/:id
 * @access  Private (Super Admin)
 */
export const deleteAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    const admin = await Admin.findById(id);
    
    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
      return;
    }
    
    // Prevent self-deletion
    if ((admin._id as any).toString() === req.user?.id) {
      res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
      return;
    }
    
    // Soft delete
    admin.isActive = false;
    await admin.save();
    
    res.status(200).json({
      success: true,
      message: 'Admin deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// ==================== DASHBOARD STATISTICS ====================

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard/stats
 * @access  Private (Admin)
 */
export const getDashboardStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get counts
    const [
      totalUsers,
      activeUsers,
      todayUsers,
      totalCoupons,
      activeCoupons,
      todayCoupons,
      totalEvents,
      upcomingEvents,
      totalFestivals,
      upcomingFestivals,
      pendingSankirtanRequests,
      totalDarshan,
      todayDarshan,
      totalLectures,
      totalBooks
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true, lastLogin: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }),
      User.getTodayRegistrations(),
      Coupon.countDocuments(),
      Coupon.countDocuments({ status: 'active', expiryTime: { $gte: new Date() } }),
      Coupon.getTodaysCoupons().then(coupons => coupons.length),
      Event.countDocuments({ isPublished: true }),
      Event.getUpcoming(10).then(events => events.length),
      Festival.countDocuments({ isPublished: true }),
      Festival.getUpcoming(10).then(festivals => festivals.length),
      SankirtanRequest.getPending().then(requests => requests.length),
      Darshan.countDocuments({ isPublished: true }),
      Darshan.getTodaysDarshan().then(darshan => darshan.length),
      Lecture.countDocuments({ isPublished: true }),
      Book.countDocuments({ isPublished: true })
    ]);
    
    // Get recent activity
    const recentCoupons = await Coupon.getTodaysCoupons();
    const recentUsers = await User.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('fullName mobileNumber createdAt');
    
    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          today: todayUsers
        },
        coupons: {
          total: totalCoupons,
          active: activeCoupons,
          today: todayCoupons
        },
        events: {
          total: totalEvents,
          upcoming: upcomingEvents
        },
        festivals: {
          total: totalFestivals,
          upcoming: upcomingFestivals
        },
        sankirtanRequests: {
          pending: pendingSankirtanRequests
        },
        darshan: {
          total: totalDarshan,
          today: todayDarshan
        },
        lectures: {
          total: totalLectures
        },
        books: {
          total: totalBooks
        },
        recentActivity: {
          coupons: recentCoupons.slice(0, 5),
          users: recentUsers
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get analytics data
 * @route   GET /api/admin/analytics
 * @access  Private (Admin)
 */
export const getAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate as string) : new Date();
    
    // Get statistics
    const [
      couponStats,
      darshanStats,
      lectureStats,
      notificationStats
    ] = await Promise.all([
      Coupon.aggregate([
        {
          $match: {
            generatedAt: { $gte: start, $lte: end }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$generatedAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Darshan.getStats(),
      Lecture.getStats(),
      Notification.getStats()
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        period: {
          start,
          end
        },
        coupons: {
          daily: couponStats
        },
        darshan: darshanStats,
        lectures: lectureStats,
        notifications: notificationStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==================== USER MANAGEMENT ====================

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, isActive, isVerified, page = 1, limit = 20 } = req.query;
    
    const query: any = {};
    
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { mobileNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const users = await User.find(query)
      .select('-password -otp -otpExpiry')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await User.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user details
 * @route   GET /api/admin/users/:id
 * @access  Private (Admin)
 */
export const getUserDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id).select('-password -otp -otpExpiry');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    // Get user's activity
    const [coupons, sankirtanRequests] = await Promise.all([
      Coupon.getUserCoupons(user._id as any, 10),
      SankirtanRequest.getUserRequests(user._id as any, 10)
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        user,
        activity: {
          recentCoupons: coupons,
          recentSankirtanRequests: sankirtanRequests
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user status
 * @route   PUT /api/admin/users/:id/status
 * @access  Private (Super Admin)
 */
export const updateUserStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    
    const user = await User.findById(id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    user.isActive = isActive;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: user.getPublicProfile()
    });
  } catch (error) {
    next(error);
  }
};

// ==================== COUPON MANAGEMENT ====================

/**
 * @desc    Get all coupons
 * @route   GET /api/admin/coupons
 * @access  Private (Admin)
 */
export const getAllCoupons = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { festival, status, isPaid, page = 1, limit = 20 } = req.query;
    
    const query: any = {};
    
    if (festival) query.festival = festival;
    if (status) query.status = status;
    if (isPaid !== undefined) query.isPaid = isPaid === 'true';
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const coupons = await Coupon.find(query)
      .populate('user', 'fullName mobileNumber')
      .populate('festival', 'name festivalDate')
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
      data: coupons
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Scan coupon QR code
 * @route   POST /api/admin/coupons/scan
 * @access  Private (Sub-Admin+)
 */
export const scanCoupon = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { couponCode, location } = req.body;
    
    if (!couponCode) {
      res.status(400).json({
        success: false,
        message: 'Coupon code is required'
      });
      return;
    }
    
    // Find coupon
    const coupon = await Coupon.findByCode(couponCode);
    
    if (!coupon) {
      res.status(404).json({
        success: false,
        message: 'Invalid coupon code'
      });
      return;
    }
    
    // Check if can be scanned
    if (!coupon.canBeScanned()) {
      let reason = 'Coupon cannot be scanned';
      
      if (coupon.isExpired()) reason = 'Coupon has expired';
      else if (coupon.status === 'used') reason = 'Coupon already used';
      else if (coupon.status === 'cancelled') reason = 'Coupon has been cancelled';
      else if (!coupon.isValid) reason = 'Coupon is marked as invalid';
      
      res.status(400).json({
        success: false,
        message: reason,
        data: {
          coupon: coupon.getPublicData(),
          canScan: false
        }
      });
      return;
    }
    
    // Mark as used
    await coupon.markAsUsed(req.user?.id as any, location);
    
    // Update admin stats
    await Admin.findByIdAndUpdate(req.user?.id, {
      $inc: { totalCouponsScanned: 1 }
    });
    
    res.status(200).json({
      success: true,
      message: 'Coupon redeemed successfully',
      data: {
        coupon: coupon.getPublicData(),
        user: coupon.populated('user') || null,
        festival: coupon.populated('festival') || null
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark coupon as valid/invalid
 * @route   PUT /api/admin/coupons/:id/validity
 * @access  Private (Admin)
 */
export const updateCouponValidity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { isValid, reason } = req.body;
    
    const coupon = await Coupon.findById(id);
    
    if (!coupon) {
      res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
      return;
    }
    
    if (!isValid) {
      await coupon.markAsInvalid(reason);
    } else {
      coupon.isValid = true;
      coupon.status = 'active' as any;
      await coupon.save();
    }
    
    res.status(200).json({
      success: true,
      message: `Coupon marked as ${isValid ? 'valid' : 'invalid'}`,
      data: coupon
    });
  } catch (error) {
    next(error);
  }
};

// ==================== EXPORT ALL CONTROLLERS ====================

export default {
  // Admin Management
  getAdminProfile,
  updateAdminProfile,
  changePassword,
  getAllAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  
  // Dashboard
  getDashboardStats,
  getAnalytics,
  
  // User Management
  getAllUsers,
  getUserDetails,
  updateUserStatus,
  
  // Coupon Management
  getAllCoupons,
  scanCoupon,
  updateCouponValidity
};

/**
 * USAGE IN ROUTES:
 * 
 * import adminController from './controllers/adminController';
 * 
 * // Admin Management
 * router.get('/profile', auth, adminController.getAdminProfile);
 * router.put('/profile', auth, adminController.updateAdminProfile);
 * router.put('/change-password', auth, adminController.changePassword);
 * router.get('/list', auth, checkRole('super_admin'), adminController.getAllAdmins);
 * router.post('/create', auth, checkRole('super_admin'), adminController.createAdmin);
 * router.put('/:id', auth, checkRole('super_admin'), adminController.updateAdmin);
 * router.delete('/:id', auth, checkRole('super_admin'), adminController.deleteAdmin);
 * 
 * // Dashboard
 * router.get('/dashboard/stats', auth, adminController.getDashboardStats);
 * router.get('/analytics', auth, adminController.getAnalytics);
 * 
 * // User Management
 * router.get('/users', auth, adminController.getAllUsers);
 * router.get('/users/:id', auth, adminController.getUserDetails);
 * router.put('/users/:id/status', auth, checkRole('super_admin'), adminController.updateUserStatus);
 * 
 * // Coupon Management
 * router.get('/coupons', auth, adminController.getAllCoupons);
 * router.post('/coupons/scan', auth, adminController.scanCoupon);
 * router.put('/coupons/:id/validity', auth, checkRole('admin'), adminController.updateCouponValidity);
 */