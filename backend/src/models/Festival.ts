import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Festival Model for ISKCON Bhopal App
 * Manages festival events and their prasadam coupon configurations
 * 
 * Festivals include:
 * - Janmashtami, Gaura Purnima, Ram Navami, etc.
 * - Saturday Youth Program, Sunday Satsang, Ekadashi programs
 */

// Festival Status Enum
export enum FestivalStatus {
  UPCOMING = 'upcoming',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

// Festival Type Enum
export enum FestivalType {
  MAJOR_FESTIVAL = 'major_festival',      // Janmashtami, Gaura Purnima, etc.
  MONTHLY_PROGRAM = 'monthly_program',    // Ekadashi
  WEEKLY_PROGRAM = 'weekly_program',      // Saturday Youth, Sunday Satsang
  SPECIAL_EVENT = 'special_event'         // One-time special events
}

// Coupon Configuration Interface
export interface CouponConfig {
  // Coupon Generation Settings
  isCouponEnabled: boolean;
  maxCouponsPerUser: number;
  totalCouponsAvailable: number;
  couponsGenerated: number;
  
  // Time Windows
  couponGenerationStartTime: Date;
  couponGenerationEndTime: Date;
  freeCouponDeadline: Date;
  
  // Paid Coupon Settings
  isPaidCouponEnabled: boolean;
  paidCouponAmount: number;
  paidCouponDeadline: Date;
  
  // Prasadam & Lecture Times
  lectureTime?: Date;
  prasadamTime: Date;
  
  // Expiry
  couponExpiryTime: Date;
  
  // Geofencing
  requireTemplePresence: boolean;
  templeRadiusMeters: number;
}

// Festival Interface
export interface IFestival extends Document {
  // Basic Information
  name: string;
  nameHindi?: string;
  description?: string;
  descriptionHindi?: string;
  
  // Festival Details
  festivalDate: Date;
  festivalType: FestivalType;
  status: FestivalStatus;
  
  // Images
  bannerImage?: string;
  thumbnailImage?: string;
  galleryImages?: string[];
  
  // Timing
  startTime: Date;
  endTime: Date;
  
  // Location
  venue?: string;
  venueDetails?: string;
  
  // Coupon Configuration
  couponConfig: CouponConfig;
  
  // Additional Information
  specialInstructions?: string;
  specialInstructionsHindi?: string;
  dressCode?: string;
  contactNumber?: string;
  
  // Features
  features?: string[];
  
  // SEO & Links
  slug: string;
  externalLink?: string;
  youtubeLink?: string;
  
  // Visibility
  isPublished: boolean;
  isFeatured: boolean;
  
  // Statistics
  totalRegistrations: number;
  totalAttendees: number;
  totalCouponsUsed: number;
  
  // Metadata
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  isUpcoming(): boolean;
  isOngoing(): boolean;
  isCompleted(): boolean;
  canGenerateFreeCoupon(): boolean;
  canGeneratePaidCoupon(): boolean;
  isCouponGenerationOpen(): boolean;
  getRemainingCoupons(): number;
  updateCouponStats(): Promise<void>;
}

// Festival Schema
const festivalSchema = new Schema<IFestival>(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, 'Festival name is required'],
      trim: true,
      maxlength: [200, 'Festival name cannot exceed 200 characters']
    },
    
    nameHindi: {
      type: String,
      trim: true,
      maxlength: [200, 'Hindi name cannot exceed 200 characters']
    },
    
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    
    descriptionHindi: {
      type: String,
      trim: true,
      maxlength: [2000, 'Hindi description cannot exceed 2000 characters']
    },
    
    // Festival Details
    festivalDate: {
      type: Date,
      required: [true, 'Festival date is required'],
      index: true
    },
    
    festivalType: {
      type: String,
      enum: Object.values(FestivalType),
      required: [true, 'Festival type is required'],
      default: FestivalType.SPECIAL_EVENT
    },
    
    status: {
      type: String,
      enum: Object.values(FestivalStatus),
      default: FestivalStatus.UPCOMING,
      index: true
    },
    
    // Images
    bannerImage: {
      type: String,
      trim: true
    },
    
    thumbnailImage: {
      type: String,
      trim: true
    },
    
    galleryImages: [{
      type: String,
      trim: true
    }],
    
    // Timing
    startTime: {
      type: Date,
      required: [true, 'Start time is required']
    },
    
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
      validate: {
        validator: function(this: IFestival, v: Date) {
          return v > this.startTime;
        },
        message: 'End time must be after start time'
      }
    },
    
    // Location
    venue: {
      type: String,
      trim: true,
      default: 'ISKCON Bhopal'
    },
    
    venueDetails: {
      type: String,
      trim: true
    },
    
    // Coupon Configuration
    couponConfig: {
      // Coupon Generation Settings
      isCouponEnabled: {
        type: Boolean,
        default: true
      },
      
      maxCouponsPerUser: {
        type: Number,
        default: 1,
        min: [1, 'Max coupons per user must be at least 1'],
        max: [10, 'Max coupons per user cannot exceed 10']
      },
      
      totalCouponsAvailable: {
        type: Number,
        required: [true, 'Total coupons available is required'],
        min: [1, 'Total coupons must be at least 1']
      },
      
      couponsGenerated: {
        type: Number,
        default: 0,
        min: 0
      },
      
      // Time Windows
      couponGenerationStartTime: {
        type: Date,
        required: [true, 'Coupon generation start time is required']
      },
      
      couponGenerationEndTime: {
        type: Date,
        required: [true, 'Coupon generation end time is required']
      },
      
      freeCouponDeadline: {
        type: Date,
        required: [true, 'Free coupon deadline is required']
      },
      
      // Paid Coupon Settings
      isPaidCouponEnabled: {
        type: Boolean,
        default: false
      },
      
      paidCouponAmount: {
        type: Number,
        default: 0,
        min: [0, 'Paid coupon amount cannot be negative']
      },
      
      paidCouponDeadline: {
        type: Date
      },
      
      // Prasadam & Lecture Times
      lectureTime: {
        type: Date
      },
      
      prasadamTime: {
        type: Date,
        required: [true, 'Prasadam time is required']
      },
      
      // Expiry
      couponExpiryTime: {
        type: Date,
        required: [true, 'Coupon expiry time is required']
      },
      
      // Geofencing
      requireTemplePresence: {
        type: Boolean,
        default: true
      },
      
      templeRadiusMeters: {
        type: Number,
        default: 150,
        min: [50, 'Temple radius must be at least 50 meters'],
        max: [500, 'Temple radius cannot exceed 500 meters']
      }
    },
    
    // Additional Information
    specialInstructions: {
      type: String,
      trim: true
    },
    
    specialInstructionsHindi: {
      type: String,
      trim: true
    },
    
    dressCode: {
      type: String,
      trim: true
    },
    
    contactNumber: {
      type: String,
      trim: true
    },
    
    // Features
    features: [{
      type: String,
      trim: true
    }],
    
    // SEO & Links
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    
    externalLink: {
      type: String,
      trim: true
    },
    
    youtubeLink: {
      type: String,
      trim: true
    },
    
    // Visibility
    isPublished: {
      type: Boolean,
      default: false,
      index: true
    },
    
    isFeatured: {
      type: Boolean,
      default: false
    },
    
    // Statistics
    totalRegistrations: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalAttendees: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalCouponsUsed: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Metadata
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    },
    
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// ==================== INDEXES ====================

festivalSchema.index({ festivalDate: 1, status: 1 });
festivalSchema.index({ festivalType: 1, isPublished: 1 });
festivalSchema.index({ slug: 1 });
festivalSchema.index({ 'couponConfig.couponGenerationStartTime': 1 });
festivalSchema.index({ 'couponConfig.couponGenerationEndTime': 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate slug from festival name
festivalSchema.pre('save', function(next) {
  if (this.isModified('name') || this.isNew) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    // Add date to make slug unique
    const dateStr = new Date(this.festivalDate).toISOString().split('T')[0];
    this.slug = `${this.slug}-${dateStr}`;
  }
  next();
});

// Auto-update status based on dates
festivalSchema.pre('save', function(next) {
  const now = new Date();
  
  if (this.status !== FestivalStatus.CANCELLED) {
    if (now < this.startTime) {
      this.status = FestivalStatus.UPCOMING;
    } else if (now >= this.startTime && now <= this.endTime) {
      this.status = FestivalStatus.ONGOING;
    } else if (now > this.endTime) {
      this.status = FestivalStatus.COMPLETED;
    }
  }
  
  next();
});

// ==================== INSTANCE METHODS ====================

// Check if festival is upcoming
festivalSchema.methods.isUpcoming = function(): boolean {
  return this.status === FestivalStatus.UPCOMING || new Date() < this.startTime;
};

// Check if festival is ongoing
festivalSchema.methods.isOngoing = function(): boolean {
  const now = new Date();
  return this.status === FestivalStatus.ONGOING || 
         (now >= this.startTime && now <= this.endTime);
};

// Check if festival is completed
festivalSchema.methods.isCompleted = function(): boolean {
  return this.status === FestivalStatus.COMPLETED || new Date() > this.endTime;
};

// Check if free coupon can be generated
festivalSchema.methods.canGenerateFreeCoupon = function(): boolean {
  if (!this.couponConfig.isCouponEnabled) return false;
  
  const now = new Date();
  return now >= this.couponConfig.couponGenerationStartTime &&
         now <= this.couponConfig.freeCouponDeadline &&
         this.getRemainingCoupons() > 0;
};

// Check if paid coupon can be generated
festivalSchema.methods.canGeneratePaidCoupon = function(): boolean {
  if (!this.couponConfig.isCouponEnabled) return false;
  if (!this.couponConfig.isPaidCouponEnabled) return false;
  
  const now = new Date();
  return now > this.couponConfig.freeCouponDeadline &&
         now <= this.couponConfig.paidCouponDeadline &&
         this.getRemainingCoupons() > 0;
};

// Check if coupon generation is open (free or paid)
festivalSchema.methods.isCouponGenerationOpen = function(): boolean {
  return this.canGenerateFreeCoupon() || this.canGeneratePaidCoupon();
};

// Get remaining coupons
festivalSchema.methods.getRemainingCoupons = function(): number {
  return Math.max(
    0,
    this.couponConfig.totalCouponsAvailable - this.couponConfig.couponsGenerated
  );
};

// Update coupon statistics
festivalSchema.methods.updateCouponStats = async function(): Promise<void> {
  const Coupon = mongoose.model('Coupon');
  
  const stats = await Coupon.aggregate([
    { $match: { festival: this._id } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        used: {
          $sum: { $cond: [{ $eq: ['$status', 'used'] }, 1, 0] }
        }
      }
    }
  ]);
  
  if (stats.length > 0) {
    this.couponConfig.couponsGenerated = stats[0].total;
    this.totalCouponsUsed = stats[0].used;
    await this.save();
  }
};

// ==================== STATIC METHODS ====================

// Get upcoming festivals
festivalSchema.statics.getUpcoming = function(limit: number = 10): Promise<IFestival[]> {
  return this.find({
    status: FestivalStatus.UPCOMING,
    isPublished: true,
    festivalDate: { $gte: new Date() }
  })
    .sort({ festivalDate: 1 })
    .limit(limit)
    .populate('createdBy', 'name email');
};

// Get ongoing festivals
festivalSchema.statics.getOngoing = function(): Promise<IFestival[]> {
  return this.find({
    status: FestivalStatus.ONGOING,
    isPublished: true
  })
    .sort({ startTime: 1 })
    .populate('createdBy', 'name email');
};

// Get featured festivals
festivalSchema.statics.getFeatured = function(limit: number = 5): Promise<IFestival[]> {
  return this.find({
    isFeatured: true,
    isPublished: true,
    festivalDate: { $gte: new Date() }
  })
    .sort({ festivalDate: 1 })
    .limit(limit);
};

// Get festivals by type
festivalSchema.statics.getByType = function(
  type: FestivalType,
  limit?: number
): Promise<IFestival[]> {
  const query = this.find({
    festivalType: type,
    isPublished: true,
    festivalDate: { $gte: new Date() }
  }).sort({ festivalDate: 1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get festivals for calendar (month view)
festivalSchema.statics.getCalendar = function(
  year: number,
  month: number
): Promise<IFestival[]> {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);
  
  return this.find({
    festivalDate: { $gte: startDate, $lte: endDate },
    isPublished: true
  }).sort({ festivalDate: 1 });
};

// Get festivals with open coupon generation
festivalSchema.statics.getWithOpenCoupons = function(): Promise<IFestival[]> {
  const now = new Date();
  
  return this.find({
    'couponConfig.isCouponEnabled': true,
    'couponConfig.couponGenerationStartTime': { $lte: now },
    'couponConfig.couponGenerationEndTime': { $gte: now },
    isPublished: true
  }).sort({ festivalDate: 1 });
};

// Get festival by slug
festivalSchema.statics.getBySlug = function(slug: string): Promise<IFestival | null> {
  return this.findOne({ slug, isPublished: true });
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for coupon availability percentage
festivalSchema.virtual('couponAvailabilityPercentage').get(function() {
  if (this.couponConfig.totalCouponsAvailable === 0) return 0;
  
  const remaining = this.getRemainingCoupons();
  return Math.round((remaining / this.couponConfig.totalCouponsAvailable) * 100);
});

// Virtual for duration in hours
festivalSchema.virtual('durationHours').get(function() {
  const diff = this.endTime.getTime() - this.startTime.getTime();
  return Math.round(diff / (1000 * 60 * 60));
});

// ==================== EXPORT MODEL ====================

interface IFestivalModel extends Model<IFestival> {
  getUpcoming(limit?: number): Promise<IFestival[]>;
  getOngoing(): Promise<IFestival[]>;
  getFeatured(limit?: number): Promise<IFestival[]>;
  getByType(type: FestivalType, limit?: number): Promise<IFestival[]>;
  getCalendar(year: number, month: number): Promise<IFestival[]>;
  getWithOpenCoupons(): Promise<IFestival[]>;
  getBySlug(slug: string): Promise<IFestival | null>;
}

const Festival = mongoose.model<IFestival, IFestivalModel>('Festival', festivalSchema);

export default Festival;

/**
 * USAGE EXAMPLES:
 * 
 * // Create Festival
 * const festival = await Festival.create({
 *   name: 'Krishna Janmashtami 2025',
 *   nameHindi: 'कृष्ण जन्माष्टमी 2025',
 *   description: 'Celebrate the birth of Lord Krishna',
 *   festivalDate: new Date('2025-08-15'),
 *   festivalType: FestivalType.MAJOR_FESTIVAL,
 *   startTime: new Date('2025-08-15T18:00:00'),
 *   endTime: new Date('2025-08-16T02:00:00'),
 *   couponConfig: {
 *     isCouponEnabled: true,
 *     maxCouponsPerUser: 1,
 *     totalCouponsAvailable: 500,
 *     couponGenerationStartTime: new Date('2025-08-14T00:00:00'),
 *     couponGenerationEndTime: new Date('2025-08-15T23:59:59'),
 *     freeCouponDeadline: new Date('2025-08-15T12:00:00'),
 *     isPaidCouponEnabled: true,
 *     paidCouponAmount: 50,
 *     paidCouponDeadline: new Date('2025-08-15T18:00:00'),
 *     lectureTime: new Date('2025-08-15T19:00:00'),
 *     prasadamTime: new Date('2025-08-15T22:00:00'),
 *     couponExpiryTime: new Date('2025-08-16T01:00:00'),
 *     requireTemplePresence: true,
 *     templeRadiusMeters: 150
 *   },
 *   isPublished: true,
 *   createdBy: adminId
 * });
 * 
 * // Check if can generate free coupon
 * if (festival.canGenerateFreeCoupon()) {
 *   // Allow free coupon generation
 * }
 * 
 * // Check if can generate paid coupon
 * if (festival.canGeneratePaidCoupon()) {
 *   // Show payment option
 * }
 * 
 * // Get remaining coupons
 * const remaining = festival.getRemainingCoupons();
 * 
 * // Get upcoming festivals
 * const upcoming = await Festival.getUpcoming(5);
 * 
 * // Get festivals with open coupons
 * const openCoupons = await Festival.getWithOpenCoupons();
 * 
 * // Get calendar
 * const calendar = await Festival.getCalendar(2025, 8);
 */