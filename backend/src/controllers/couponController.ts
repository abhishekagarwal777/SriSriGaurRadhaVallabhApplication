import { Request, Response, NextFunction } from 'express';
import Coupon, { CouponStatus } from '../models/Coupon';
import Festival from '../models/Festival';
import User from '../models/User';
import config from '../config/env';
import mongoose from "mongoose";

/**
 * Coupon Controller
 * Handles prasadam coupon operations:
 * - Coupon generation with geofencing
 * - Payment integration for paid coupons
 * - QR code generation
 * - Coupon validation and redemption
 * - User coupon management
 */

// ==================== HELPER FUNCTIONS ====================

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

/**
 * Check if user is within temple radius
 */
const isWithinTempleRadius = (
  userLat: number,
  userLon: number,
  radiusMeters: number = config.TEMPLE_RADIUS_METERS
): boolean => {
  const distance = calculateDistance(
    userLat,
    userLon,
    config.TEMPLE_LATITUDE,
    config.TEMPLE_LONGITUDE
  );
  
  return distance <= radiusMeters;
};


/**
 * @desc    Get available festivals for coupon generation
 * @route   GET /api/coupons/festivals/available
 * @access  Private (User)
 */
export const getAvailableFestivals = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const festivals = await Festival.getWithOpenCoupons();

    const festivalsWithUserData = await Promise.all(
      festivals.map(async (festival) => {
        const userCouponCount = await Coupon.countUserFestivalCoupons(
          new mongoose.Types.ObjectId(req.user!.id as string),
          new mongoose.Types.ObjectId(festival._id as string),
          CouponStatus.ACTIVE
        );

        const canGenerate = userCouponCount < festival.couponConfig.maxCouponsPerUser;
        const remainingCoupons = festival.getRemainingCoupons();

        return {
          _id: new mongoose.Types.ObjectId(festival._id as string),
          name: festival.name,
          nameHindi: festival.nameHindi,
          festivalDate: festival.festivalDate,
          festivalType: festival.festivalType,
          bannerImage: festival.bannerImage,
          couponConfig: {
            isCouponEnabled: festival.couponConfig.isCouponEnabled,
            maxCouponsPerUser: festival.couponConfig.maxCouponsPerUser,
            totalCouponsAvailable: festival.couponConfig.totalCouponsAvailable,
            remainingCoupons,
            couponGenerationStartTime: festival.couponConfig.couponGenerationStartTime,
            couponGenerationEndTime: festival.couponConfig.couponGenerationEndTime,
            freeCouponDeadline: festival.couponConfig.freeCouponDeadline,
            isPaidCouponEnabled: festival.couponConfig.isPaidCouponEnabled,
            paidCouponAmount: festival.couponConfig.paidCouponAmount,
            paidCouponDeadline: festival.couponConfig.paidCouponDeadline,
            lectureTime: festival.couponConfig.lectureTime,
            prasadamTime: festival.couponConfig.prasadamTime,
            couponExpiryTime: festival.couponConfig.couponExpiryTime,
          },
          userCouponCount,
          canGenerate,
          canGenerateFree: festival.canGenerateFreeCoupon() && canGenerate,
          canGeneratePaid: festival.canGeneratePaidCoupon() && canGenerate,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: festivalsWithUserData.length,
      data: festivalsWithUserData,
    });
  } catch (error) {
    next(error);
  }
};


// ==================== COUPON GENERATION ====================

// festivals.map(async (festival) => {
//   const userCouponCount = await Coupon.countUserFestivalCoupons(
//     new mongoose.Types.ObjectId(req.user!.id as string),
//     new mongoose.Types.ObjectId(festival._id as string),
//     CouponStatus.ACTIVE
//   );
        
//   const canGenerate = userCouponCount < festival.couponConfig.maxCouponsPerUser;
//   const remainingCoupons = festival.getRemainingCoupons();
        
//   return {
//     _id: new mongoose.Types.ObjectId(festival._id as string),
//     name: festival.name,
//     nameHindi: festival.nameHindi,
//     festivalDate: festival.festivalDate,
//     festivalType: festival.festivalType,
//     bannerImage: festival.bannerImage,
//     couponConfig: {
//       isCouponEnabled: festival.couponConfig.isCouponEnabled,
//       maxCouponsPerUser: festival.couponConfig.maxCouponsPerUser,
//       totalCouponsAvailable: festival.couponConfig.totalCouponsAvailable,
//       remainingCoupons,
//       couponGenerationStartTime: festival.couponConfig.couponGenerationStartTime,
//       couponGenerationEndTime: festival.couponConfig.couponGenerationEndTime,
//       freeCouponDeadline: festival.couponConfig.freeCouponDeadline,
//       isPaidCouponEnabled: festival.couponConfig.isPaidCouponEnabled,
//       paidCouponAmount: festival.couponConfig.paidCouponAmount,
//       paidCouponDeadline: festival.couponConfig.paidCouponDeadline,
//       lectureTime: festival.couponConfig.lectureTime,
//       prasadamTime: festival.couponConfig.prasadamTime,
//       couponExpiryTime: festival.couponConfig.couponExpiryTime
//     },
//     userCouponCount,
//     canGenerate,
//     canGenerateFree: festival.canGenerateFreeCoupon() && canGenerate,
//     canGeneratePaid: festival.canGeneratePaidCoupon() && canGenerate
//   };
// })


/**
 * @desc    Generate prasadam coupon
 * @route   POST /api/coupons/generate
 * @access  Private (User)
 */
export const generateCoupon = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { festivalId, latitude, longitude } = req.body;
    
    // Validation
    if (!festivalId) {
      res.status(400).json({
        success: false,
        message: 'Festival ID is required'
      });
      return;
    }
    
    if (!latitude || !longitude) {
      res.status(400).json({
        success: false,
        message: 'Location coordinates are required'
      });
      return;
    }
    
    // Get festival
    const festival = await Festival.findById(festivalId);
    
    if (!festival) {
      res.status(404).json({
        success: false,
        message: 'Festival not found'
      });
      return;
    }
    
    // Check if user profile is complete
    const user = await User.findById(new mongoose.Types.ObjectId(req.user!.id));
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    if (!user.isProfileComplete) {
      res.status(400).json({
        success: false,
        message: 'Please complete your profile before generating coupons',
        profileCompletion: user.profileCompletionPercentage
      });
      return;
    }
    
    // Check geofencing if required
    if (festival.couponConfig.requireTemplePresence) {
      const withinRadius = isWithinTempleRadius(
        latitude,
        longitude,
        festival.couponConfig.templeRadiusMeters
      );
      
      if (!withinRadius) {
        res.status(403).json({
          success: false,
          message: 'You must be within temple premises to generate coupon',
          requiredRadius: festival.couponConfig.templeRadiusMeters,
          templeLocation: {
            latitude: config.TEMPLE_LATITUDE,
            longitude: config.TEMPLE_LONGITUDE
          }
        });
        return;
      }
    }
    
    // Check if coupon generation is open
    if (!festival.isCouponGenerationOpen()) {
      res.status(400).json({
        success: false,
        message: 'Coupon generation is currently closed for this festival'
      });
      return;
    }
    
    // Check user's coupon limit
    const userCouponCount = await Coupon.countUserFestivalCoupons(
      new mongoose.Types.ObjectId(req.user!.id),
      festivalId,
      CouponStatus.ACTIVE
    );
    
    if (userCouponCount >= festival.couponConfig.maxCouponsPerUser) {
      res.status(400).json({
        success: false,
        message: `You have reached the maximum limit of ${festival.couponConfig.maxCouponsPerUser} coupon(s) for this festival`
      });
      return;
    }
    
    // Check remaining coupons
    if (festival.getRemainingCoupons() <= 0) {
      res.status(400).json({
        success: false,
        message: 'No coupons available for this festival'
      });
      return;
    }
    
    // Determine if payment is required
    const canGenerateFree = festival.canGenerateFreeCoupon();
    const canGeneratePaid = festival.canGeneratePaidCoupon();
    
    let isPaid = false;
    let paymentAmount = 0;
    
    if (!canGenerateFree && canGeneratePaid) {
      isPaid = true;
      paymentAmount = festival.couponConfig.paidCouponAmount;
      
      // TODO: Integrate Razorpay payment
      // For now, we'll generate the coupon as paid but pending payment
      res.status(402).json({
        success: false,
        message: 'Payment required',
        data: {
          amount: paymentAmount,
          currency: 'INR',
          festivalName: festival.name,
          // Return Razorpay order details here
        }
      });
      return;
    } else if (!canGenerateFree && !canGeneratePaid) {
      res.status(400).json({
        success: false,
        message: 'Coupon generation window has closed'
      });
      return;
    }
    
    // Generate coupon
    const coupon = await Coupon.create({
      user: new mongoose.Types.ObjectId(req.user!.id),
      festival: festivalId,
      festivalName: festival.name,
      festivalDate: festival.festivalDate,
      lectureTime: festival.couponConfig.lectureTime,
      prasadamTime: festival.couponConfig.prasadamTime,
      expiryTime: festival.couponConfig.couponExpiryTime,
      isPaid,
      paymentAmount,
      generatedLocation: {
        latitude,
        longitude
      },
      generatedDeviceInfo: {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip
      }
    });
    
    // Update festival coupon count
    festival.couponConfig.couponsGenerated += 1;
    await festival.save();
    
    // Update user's coupon count
    user.totalCouponsGenerated += 1;
    await user.save();
    
    res.status(201).json({
      success: true,
      message: 'Coupon generated successfully',
      data: coupon.getPublicData()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's coupons
 * @route   GET /api/coupons/my-coupons
 * @access  Private (User)
 */
export const getMyCoupons = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, festivalId, page = 1, limit = 20 } = req.query;
    
    const query: any = { user: new mongoose.Types.ObjectId(req.user!.id) };
    
    if (status) query.status = status;
    if (festivalId) query.festival = festivalId;
    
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
      data: coupons.map(coupon => coupon.getPublicData())
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get active coupons
 * @route   GET /api/coupons/active
 * @access  Private (User)
 */
export const getActiveCoupons = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const coupons = await Coupon.getUserActiveCoupons(new mongoose.Types.ObjectId(req.user!.id));
    
    res.status(200).json({
      success: true,
      count: coupons.length,
      data: coupons.map(coupon => coupon.getPublicData())
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get coupon details
 * @route   GET /api/coupons/:id
 * @access  Private (User)
 */
export const getCouponDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    const coupon = await Coupon.findById(id)
      .populate('festival', 'name festivalDate thumbnailImage couponConfig')
      .populate('scannedBy', 'name email');
    
    if (!coupon) {
      res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
      return;
    }
    
    // Check if coupon belongs to user
    if (coupon.user.toString() !== req.user!.id.toString()) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to view this coupon'
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: coupon.getPublicData()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel coupon
 * @route   PUT /api/coupons/:id/cancel
 * @access  Private (User)
 */
export const cancelCoupon = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const coupon = await Coupon.findById(id);
    
    if (!coupon) {
      res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
      return;
    }
    
    // Check if coupon belongs to user
    if (coupon.user.toString() !== req.user!.id.toString()) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to cancel this coupon'
      });
      return;
    }
    
    // Check if can be cancelled
    if (!coupon.canBeCancelled()) {
      res.status(400).json({
        success: false,
        message: 'This coupon cannot be cancelled'
      });
      return;
    }
    
    // Cancel coupon
    await coupon.cancel(reason);
    
    res.status(200).json({
      success: true,
      message: 'Coupon cancelled successfully',
      data: coupon.getPublicData()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Validate coupon (check if can be scanned)
 * @route   POST /api/coupons/validate
 * @access  Private (User)
 */
export const validateCoupon = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { couponCode } = req.body;
    
    if (!couponCode) {
      res.status(400).json({
        success: false,
        message: 'Coupon code is required'
      });
      return;
    }
    
    const coupon = await Coupon.findByCode(couponCode);
    
    if (!coupon) {
      res.status(404).json({
        success: false,
        message: 'Invalid coupon code'
      });
      return;
    }
    
    // Check if coupon belongs to user
    if (coupon.user.toString() !== req.user!.id.toString()) {
      res.status(403).json({
        success: false,
        message: 'This coupon does not belong to you'
      });
      return;
    }
    
    const canScan = coupon.canBeScanned();
    let message = 'Coupon is valid';
    
    if (!canScan) {
      if (coupon.isExpired()) message = 'Coupon has expired';
      else if (coupon.status === CouponStatus.USED) message = 'Coupon already used';
      else if (coupon.status === CouponStatus.CANCELLED) message = 'Coupon has been cancelled';
      else if (!coupon.isValid) message = 'Coupon is marked as invalid';
      else message = 'Coupon cannot be used at this time';
    }
    
    res.status(200).json({
      success: canScan,
      message,
      data: {
        coupon: coupon.getPublicData(),
        canScan,
        timeUntilExpiry: (coupon as any).timeUntilExpiry
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==================== STATISTICS ====================

/**
 * @desc    Get user's coupon statistics
 * @route   GET /api/coupons/statistics
 * @access  Private (User)
 */
export const getUserCouponStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.id);
    
    const [
      totalCoupons,
      activeCoupons,
      usedCoupons,
      expiredCoupons,
      cancelledCoupons
    ] = await Promise.all([
      Coupon.countDocuments({ user: userId }),
      Coupon.countDocuments({ 
        user: userId, 
        status: CouponStatus.ACTIVE,
        expiryTime: { $gte: new Date() }
      }),
      Coupon.countDocuments({ user: userId, status: CouponStatus.USED }),
      Coupon.countDocuments({ user: userId, status: CouponStatus.EXPIRED }),
      Coupon.countDocuments({ user: userId, status: CouponStatus.CANCELLED })
    ]);
    
    // Get recent coupons
    const recentCoupons = await Coupon.getUserCoupons(userId, 5);
    
    res.status(200).json({
      success: true,
      data: {
        total: totalCoupons,
        active: activeCoupons,
        used: usedCoupons,
        expired: expiredCoupons,
        cancelled: cancelledCoupons,
        recentCoupons: recentCoupons.map(c => c.getPublicData())
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get festival coupon statistics (for specific festival)
 * @route   GET /api/coupons/festivals/:id/statistics
 * @access  Private (User)
 */
export const getFestivalCouponStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    const festival = await Festival.findById(id);
    
    if (!festival) {
      res.status(404).json({
        success: false,
        message: 'Festival not found'
      });
      return;
    }
    
    const stats = await Coupon.getFestivalStats(new mongoose.Types.ObjectId(festival._id as string));
    
    res.status(200).json({
      success: true,
      data: {
        festival: {
          name: festival.name,
          festivalDate: festival.festivalDate
        },
        ...stats,
        remainingCoupons: festival.getRemainingCoupons(),
        availabilityPercentage: (festival as any).couponAvailabilityPercentage
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==================== EXPORT ALL CONTROLLERS ====================

export default {
  // Coupon Generation
  getAvailableFestivals,
  generateCoupon,
  
  // Coupon Management
  getMyCoupons,
  getActiveCoupons,
  getCouponDetails,
  cancelCoupon,
  validateCoupon,
  
  // Statistics
  getUserCouponStats,
  getFestivalCouponStats
};

/**
 * USAGE IN ROUTES:
 * 
 * import couponController from './controllers/couponController';
 * 
 * // Coupon Generation
 * router.get('/festivals/available', auth, couponController.getAvailableFestivals);
 * router.post('/generate', auth, couponController.generateCoupon);
 * 
 * // Coupon Management
 * router.get('/my-coupons', auth, couponController.getMyCoupons);
 * router.get('/active', auth, couponController.getActiveCoupons);
 * router.get('/:id', auth, couponController.getCouponDetails);
 * router.put('/:id/cancel', auth, couponController.cancelCoupon);
 * router.post('/validate', auth, couponController.validateCoupon);
 * 
 * // Statistics
 * router.get('/statistics', auth, couponController.getUserCouponStats);
 * router.get('/festivals/:id/statistics', auth, couponController.getFestivalCouponStats);
 */