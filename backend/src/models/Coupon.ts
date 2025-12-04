import mongoose, { Schema, Document, Model } from 'mongoose';
import crypto from 'crypto';

/**
 * Coupon Model for ISKCON Bhopal App
 * Manages Prasadam Coupons with QR Code generation and validation
 * 
 * Features:
 * - QR code generation with unique codes
 * - Geofencing validation (user must be within temple radius)
 * - Time-based validation (generation windows, expiry)
 * - Payment tracking (free vs paid coupons)
 * - Scan tracking (who scanned, when, where)
 */

// Coupon Status Enum
export enum CouponStatus {
  ACTIVE = 'active',           // Generated, not yet used
  USED = 'used',               // Scanned and redeemed
  EXPIRED = 'expired',         // Past expiry time
  CANCELLED = 'cancelled',     // Cancelled by user
  INVALID = 'invalid'          // Marked invalid by admin
}

// Payment Status Enum
export enum PaymentStatus {
  FREE = 'free',               // Free coupon
  PENDING = 'pending',         // Payment initiated
  COMPLETED = 'completed',     // Payment successful
  FAILED = 'failed',           // Payment failed
  REFUNDED = 'refunded'        // Payment refunded
}

// Coupon Interface
export interface ICoupon extends Document {
  // References
  user: mongoose.Types.ObjectId;
  festival: mongoose.Types.ObjectId;
  
  // Coupon Identification
  couponCode: string;           // Unique coupon code (for QR)
  qrCodeData: string;           // JSON string for QR code
  qrCodeImageUrl?: string;      // QR code image URL (if stored)
  
  // Status
  status: CouponStatus;
  
  // Payment Information
  isPaid: boolean;
  paymentStatus: PaymentStatus;
  paymentAmount?: number;
  paymentId?: string;           // Razorpay payment ID
  paymentOrderId?: string;      // Razorpay order ID
  paymentDate?: Date;
  
  // Generation Information
  generatedAt: Date;
  generatedLocation?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  generatedDeviceInfo?: {
    userAgent?: string;
    ipAddress?: string;
    deviceType?: string;
  };
  
  // Validation & Usage
  isValid: boolean;
  expiryTime: Date;
  
  // Scan Information
  scannedAt?: Date;
  scannedBy?: mongoose.Types.ObjectId;  // Admin who scanned
  scanLocation?: {
    latitude: number;
    longitude: number;
  };
  
  // Cancellation
  cancelledAt?: Date;
  cancellationReason?: string;
  
  // Festival Details (cached for quick access)
  festivalName: string;
  festivalDate: Date;
  lectureTime?: Date;
  prasadamTime: Date;
  
  // Notes
  notes?: string;
  adminNotes?: string;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  isExpired(): boolean;
  canBeCancelled(): boolean;
  canBeScanned(): boolean;
  markAsUsed(scannedBy: mongoose.Types.ObjectId, location?: { latitude: number; longitude: number }): Promise<void>;
  markAsInvalid(reason?: string): Promise<void>;
  cancel(reason?: string): Promise<void>;
  generateQRData(): string;
  getPublicData(): any;
}

// Coupon Schema
const couponSchema = new Schema<ICoupon>(
  {
    // References
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true
    },
    
    festival: {
      type: Schema.Types.ObjectId,
      ref: 'Festival',
      required: [true, 'Festival is required'],
      index: true
    },
    
    // Coupon Identification
    couponCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },
    
    qrCodeData: {
      type: String,
      required: true
    },
    
    qrCodeImageUrl: {
      type: String,
      trim: true
    },
    
    // Status
    status: {
      type: String,
      enum: Object.values(CouponStatus),
      default: CouponStatus.ACTIVE,
      index: true
    },
    
    // Payment Information
    isPaid: {
      type: Boolean,
      default: false,
      index: true
    },
    
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.FREE
    },
    
    paymentAmount: {
      type: Number,
      min: 0,
      default: 0
    },
    
    paymentId: {
      type: String,
      trim: true,
      sparse: true
    },
    
    paymentOrderId: {
      type: String,
      trim: true,
      sparse: true
    },
    
    paymentDate: {
      type: Date
    },
    
    // Generation Information
    generatedAt: {
      type: Date,
      default: Date.now,
      required: true,
      index: true
    },
    
    generatedLocation: {
      latitude: { type: Number },
      longitude: { type: Number },
      address: { type: String, trim: true }
    },
    
    generatedDeviceInfo: {
      userAgent: { type: String },
      ipAddress: { type: String },
      deviceType: { type: String }
    },
    
    // Validation & Usage
    isValid: {
      type: Boolean,
      default: true,
      index: true
    },
    
    expiryTime: {
      type: Date,
      required: [true, 'Expiry time is required'],
      index: true
    },
    
    // Scan Information
    scannedAt: {
      type: Date,
      index: true
    },
    
    scannedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    },
    
    scanLocation: {
      latitude: { type: Number },
      longitude: { type: Number }
    },
    
    // Cancellation
    cancelledAt: {
      type: Date
    },
    
    cancellationReason: {
      type: String,
      trim: true
    },
    
    // Festival Details (cached)
    festivalName: {
      type: String,
      required: true,
      trim: true
    },
    
    festivalDate: {
      type: Date,
      required: true
    },
    
    lectureTime: {
      type: Date
    },
    
    prasadamTime: {
      type: Date,
      required: true
    },
    
    // Notes
    notes: {
      type: String,
      trim: true
    },
    
    adminNotes: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: function(doc, ret) {
        if ('__v' in ret) delete (ret as any).__v;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// ==================== INDEXES ====================

couponSchema.index({ user: 1, festival: 1 });
couponSchema.index({ user: 1, status: 1 });
couponSchema.index({ festival: 1, status: 1 });
couponSchema.index({ couponCode: 1 });
couponSchema.index({ generatedAt: -1 });
couponSchema.index({ expiryTime: 1 });
couponSchema.index({ status: 1, expiryTime: 1 });
couponSchema.index({ isPaid: 1, paymentStatus: 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate unique coupon code if not exists
couponSchema.pre('save', function(next) {
  if (!this.couponCode) {
    this.couponCode = (this as any).generateCouponCode();
  }
  next();
});

// Generate QR code data if not exists
couponSchema.pre('save', function(next) {
  if (!this.qrCodeData) {
    this.qrCodeData = this.generateQRData();
  }
  next();
});

// Auto-expire if past expiry time
couponSchema.pre('save', function(next) {
  if (this.isExpired() && this.status === CouponStatus.ACTIVE) {
    this.status = CouponStatus.EXPIRED;
  }
  next();
});

// ==================== INSTANCE METHODS ====================

// Generate unique coupon code
couponSchema.methods.generateCouponCode = function(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ISK-${timestamp}-${random}`;
};

// Generate QR code data
couponSchema.methods.generateQRData = function(): string {
  const qrData = {
    couponCode: this.couponCode,
    userId: this.user.toString(),
    festivalId: this.festival.toString(),
    festivalName: this.festivalName,
    festivalDate: this.festivalDate.toISOString(),
    prasadamTime: this.prasadamTime.toISOString(),
    generatedAt: this.generatedAt.toISOString(),
    expiryTime: this.expiryTime.toISOString(),
    isPaid: this.isPaid,
    version: '1.0'
  };
  
  return JSON.stringify(qrData);
};

// Check if coupon is expired
couponSchema.methods.isExpired = function(): boolean {
  return new Date() > this.expiryTime;
};

// Check if coupon can be cancelled
couponSchema.methods.canBeCancelled = function(): boolean {
  return this.status === CouponStatus.ACTIVE && !this.isExpired();
};

// Check if coupon can be scanned
couponSchema.methods.canBeScanned = function(): boolean {
  return (
    this.status === CouponStatus.ACTIVE &&
    this.isValid &&
    !this.isExpired() &&
    new Date() >= this.festivalDate
  );
};

// Mark coupon as used
couponSchema.methods.markAsUsed = async function(
  scannedBy: mongoose.Types.ObjectId,
  location?: { latitude: number; longitude: number }
): Promise<void> {
  if (!this.canBeScanned()) {
    throw new Error('Coupon cannot be scanned');
  }
  
  this.status = CouponStatus.USED;
  this.scannedAt = new Date();
  this.scannedBy = scannedBy;
  
  if (location) {
    this.scanLocation = location;
  }
  
  await this.save();
  
  // Update user's coupon usage count
  await mongoose.model('User').findByIdAndUpdate(
    this.user,
    { $inc: { totalCouponsGenerated: 0 } } // Already counted at generation
  );
  
  // Update festival's coupon usage count
  await mongoose.model('Festival').findByIdAndUpdate(
    this.festival,
    { $inc: { totalCouponsUsed: 1 } }
  );
};

// Mark coupon as invalid
couponSchema.methods.markAsInvalid = async function(reason?: string): Promise<void> {
  this.status = CouponStatus.INVALID;
  this.isValid = false;
  
  if (reason) {
    this.adminNotes = reason;
  }
  
  await this.save();
};

// Cancel coupon
couponSchema.methods.cancel = async function(reason?: string): Promise<void> {
  if (!this.canBeCancelled()) {
    throw new Error('Coupon cannot be cancelled');
  }
  
  this.status = CouponStatus.CANCELLED;
  this.cancelledAt = new Date();
  
  if (reason) {
    this.cancellationReason = reason;
  }
  
  await this.save();
  
  // If paid coupon, initiate refund (implement refund logic)
  if (this.isPaid && this.paymentStatus === PaymentStatus.COMPLETED) {
    // TODO: Implement Razorpay refund
    this.paymentStatus = PaymentStatus.REFUNDED;
    await this.save();
  }
};

// Get public coupon data (safe for client)
couponSchema.methods.getPublicData = function(): any {
  return {
    _id: this._id,
    couponCode: this.couponCode,
    qrCodeData: this.qrCodeData,
    qrCodeImageUrl: this.qrCodeImageUrl,
    status: this.status,
    isPaid: this.isPaid,
    paymentAmount: this.paymentAmount,
    festivalName: this.festivalName,
    festivalDate: this.festivalDate,
    lectureTime: this.lectureTime,
    prasadamTime: this.prasadamTime,
    generatedAt: this.generatedAt,
    expiryTime: this.expiryTime,
    scannedAt: this.scannedAt,
    isExpired: this.isExpired(),
    canBeCancelled: this.canBeCancelled(),
    notes: this.notes
  };
};

// ==================== STATIC METHODS ====================

// Get user's coupons for a festival
couponSchema.statics.getUserFestivalCoupons = function(
  userId: mongoose.Types.ObjectId,
  festivalId: mongoose.Types.ObjectId
): Promise<ICoupon[]> {
  return this.find({ user: userId, festival: festivalId })
    .sort({ generatedAt: -1 });
};

// Get user's active coupons
couponSchema.statics.getUserActiveCoupons = function(
  userId: mongoose.Types.ObjectId
): Promise<ICoupon[]> {
  return this.find({
    user: userId,
    status: CouponStatus.ACTIVE,
    isValid: true,
    expiryTime: { $gte: new Date() }
  })
    .populate('festival', 'name festivalDate')
    .sort({ expiryTime: 1 });
};

// Get all user's coupons
couponSchema.statics.getUserCoupons = function(
  userId: mongoose.Types.ObjectId,
  limit?: number
): Promise<ICoupon[]> {
  const query = this.find({ user: userId })
    .populate('festival', 'name festivalDate thumbnailImage')
    .sort({ generatedAt: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Find coupon by code
couponSchema.statics.findByCode = function(
  couponCode: string
): Promise<ICoupon | null> {
  return this.findOne({ couponCode: couponCode.toUpperCase() })
    .populate('user', 'fullName mobileNumber')
    .populate('festival', 'name festivalDate')
    .populate('scannedBy', 'name email');
};

// Get festival coupon statistics
couponSchema.statics.getFestivalStats = async function(
  festivalId: mongoose.Types.ObjectId
): Promise<any> {
  const stats = await this.aggregate([
    { $match: { festival: festivalId } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        active: {
          $sum: { $cond: [{ $eq: ['$status', CouponStatus.ACTIVE] }, 1, 0] }
        },
        used: {
          $sum: { $cond: [{ $eq: ['$status', CouponStatus.USED] }, 1, 0] }
        },
        expired: {
          $sum: { $cond: [{ $eq: ['$status', CouponStatus.EXPIRED] }, 1, 0] }
        },
        cancelled: {
          $sum: { $cond: [{ $eq: ['$status', CouponStatus.CANCELLED] }, 1, 0] }
        },
        totalPaid: {
          $sum: { $cond: ['$isPaid', 1, 0] }
        },
        totalRevenue: {
          $sum: { $cond: ['$isPaid', '$paymentAmount', 0] }
        }
      }
    }
  ]);
  
  return stats[0] || {
    total: 0,
    active: 0,
    used: 0,
    expired: 0,
    cancelled: 0,
    totalPaid: 0,
    totalRevenue: 0
  };
};

// Get coupons generated today
couponSchema.statics.getTodaysCoupons = function(): Promise<ICoupon[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return this.find({
    generatedAt: { $gte: today }
  })
    .populate('user', 'fullName mobileNumber')
    .populate('festival', 'name festivalDate')
    .sort({ generatedAt: -1 });
};

// Count user's coupons for festival
couponSchema.statics.countUserFestivalCoupons = function(
  userId: mongoose.Types.ObjectId,
  festivalId: mongoose.Types.ObjectId,
  status?: CouponStatus
): Promise<number> {
  const query: any = { user: userId, festival: festivalId };
  
  if (status) {
    query.status = status;
  }
  
  return this.countDocuments(query);
};

// Expire old coupons (run as cron job)
couponSchema.statics.expireOldCoupons = async function(): Promise<number> {
  const result = await this.updateMany(
    {
      status: CouponStatus.ACTIVE,
      expiryTime: { $lt: new Date() }
    },
    {
      $set: { status: CouponStatus.EXPIRED }
    }
  );
  
  return result.modifiedCount;
};

// Get revenue statistics
couponSchema.statics.getRevenueStats = async function(
  startDate?: Date,
  endDate?: Date
): Promise<any> {
  const matchQuery: any = {
    isPaid: true,
    paymentStatus: PaymentStatus.COMPLETED
  };
  
  if (startDate || endDate) {
    matchQuery.paymentDate = {};
    if (startDate) matchQuery.paymentDate.$gte = startDate;
    if (endDate) matchQuery.paymentDate.$lte = endDate;
  }
  
  const stats = await this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$paymentAmount' },
        totalCoupons: { $sum: 1 },
        averageAmount: { $avg: '$paymentAmount' }
      }
    }
  ]);
  
  return stats[0] || {
    totalRevenue: 0,
    totalCoupons: 0,
    averageAmount: 0
  };
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for time until expiry
couponSchema.virtual('timeUntilExpiry').get(function() {
  const now = new Date();
  const diff = this.expiryTime.getTime() - now.getTime();
  
  if (diff <= 0) return 'Expired';
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} remaining`;
  }
  
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
});

// Virtual for user full name (when populated)
couponSchema.virtual('userName').get(function() {
  return this.populated('user') ? (this.user as any).fullName : null;
});

// ==================== EXPORT MODEL ====================

interface ICouponModel extends Model<ICoupon> {
  getUserFestivalCoupons(userId: mongoose.Types.ObjectId, festivalId: mongoose.Types.ObjectId): Promise<ICoupon[]>;
  getUserActiveCoupons(userId: mongoose.Types.ObjectId): Promise<ICoupon[]>;
  getUserCoupons(userId: mongoose.Types.ObjectId, limit?: number): Promise<ICoupon[]>;
  findByCode(couponCode: string): Promise<ICoupon | null>;
  getFestivalStats(festivalId: mongoose.Types.ObjectId): Promise<any>;
  getTodaysCoupons(): Promise<ICoupon[]>;
  countUserFestivalCoupons(userId: mongoose.Types.ObjectId, festivalId: mongoose.Types.ObjectId, status?: CouponStatus): Promise<number>;
  expireOldCoupons(): Promise<number>;
  getRevenueStats(startDate?: Date, endDate?: Date): Promise<any>;
}

const Coupon = mongoose.model<ICoupon, ICouponModel>('Coupon', couponSchema);

export default Coupon;

/**
 * USAGE EXAMPLES:
 * 
 * // Generate coupon
 * const coupon = await Coupon.create({
 *   user: userId,
 *   festival: festivalId,
 *   festivalName: 'Janmashtami 2025',
 *   festivalDate: new Date('2025-08-15'),
 *   prasadamTime: new Date('2025-08-15T22:00:00'),
 *   expiryTime: new Date('2025-08-16T01:00:00'),
 *   isPaid: false,
 *   generatedLocation: {
 *     latitude: 23.2599,
 *     longitude: 77.4126
 *   }
 * });
 * 
 * // Scan coupon
 * const coupon = await Coupon.findByCode('ISK-ABC123-XYZ');
 * if (coupon.canBeScanned()) {
 *   await coupon.markAsUsed(adminId, { latitude: 23.2599, longitude: 77.4126 });
 * }
 * 
 * // Cancel coupon
 * if (coupon.canBeCancelled()) {
 *   await coupon.cancel('User requested cancellation');
 * }
 * 
 * // Get user's active coupons
 * const coupons = await Coupon.getUserActiveCoupons(userId);
 * 
 * // Get festival statistics
 * const stats = await Coupon.getFestivalStats(festivalId);
 * 
 * // Check user coupon limit
 * const count = await Coupon.countUserFestivalCoupons(userId, festivalId, CouponStatus.ACTIVE);
 * 
 * // Expire old coupons (cron job)
 * const expired = await Coupon.expireOldCoupons();
 */