import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * User Model for ISKCON Bhopal App
 * Handles user registration, authentication, and profile management
 */

// User Interface
export interface IUser extends Document {
  // Basic Information
  mobileNumber: string;
  countryCode: string;
  email?: string;
  password?: string;
  
  // Profile Information
  fullName?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  occupation?: string;
  address?: {
    line1?: string;
    line2?: string;
    line3?: string;
    line4?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  
  // Profile Completion
  isProfileComplete: boolean;
  profileCompletionPercentage: number;
  
  // Preferences
  language: 'en' | 'hi';
  notificationsEnabled: boolean;
  
  // Authentication
  isVerified: boolean;
  isActive: boolean;
  lastLogin?: Date;
  fcmToken?: string; // For push notifications
  
  // OTP Management
  otp?: string;
  otpExpiry?: Date;
  otpAttempts: number;
  lastOtpSent?: Date;
  
  // Google Sign-In
  googleId?: string;
  googleEmail?: string;
  profilePicture?: string;
  
  // Spiritual Progress (for future features)
  japa?: {
    dailyTarget?: number;
    completed?: number;
    streak?: number;
  };
  
  // Activity Tracking
  totalCouponsGenerated: number;
  totalEventsAttended: number;
  totalDonations: number;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  generateOTP(): string;
  isOTPValid(otp: string): boolean;
  calculateProfileCompletion(): number;
  getPublicProfile(): Partial<IUser>;
}

// User Schema
const userSchema = new Schema<IUser>(
  {
    // Basic Information
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true,
      validate: {
        validator: function(v: string) {
          return /^[0-9]{10}$/.test(v);
        },
        message: 'Mobile number must be 10 digits'
      },
      index: true
    },
    
    countryCode: {
      type: String,
      default: '+91',
      trim: true
    },
    
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true, // Allows multiple null values
      validate: {
        validator: function(v: string) {
          if (!v) return true; // Optional field
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: 'Please enter a valid email address'
      }
    },
    
    password: {
      type: String,
      minlength: [6, 'Password must be at least 6 characters'],
      select: false // Don't return password by default
    },
    
    // Profile Information
    fullName: {
      type: String,
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    
    dateOfBirth: {
      type: Date,
      validate: {
        validator: function(v: Date) {
          if (!v) return true;
          return v <= new Date(); // DOB cannot be in future
        },
        message: 'Date of birth cannot be in the future'
      }
    },
    
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      lowercase: true
    },
    
    occupation: {
      type: String,
      trim: true,
      maxlength: [100, 'Occupation cannot exceed 100 characters']
    },
    
    address: {
      line1: { type: String, trim: true },
      line2: { type: String, trim: true },
      line3: { type: String, trim: true },
      line4: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      pincode: { 
        type: String, 
        trim: true,
        validate: {
          validator: function(v: string) {
            if (!v) return true;
            return /^[0-9]{6}$/.test(v);
          },
          message: 'Pincode must be 6 digits'
        }
      }
    },
    
    // Profile Completion
    isProfileComplete: {
      type: Boolean,
      default: false
    },
    
    profileCompletionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    
    // Preferences
    language: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en'
    },
    
    notificationsEnabled: {
      type: Boolean,
      default: true
    },
    
    // Authentication
    isVerified: {
      type: Boolean,
      default: false
    },
    
    isActive: {
      type: Boolean,
      default: true
    },
    
    lastLogin: {
      type: Date
    },
    
    fcmToken: {
      type: String,
      select: false
    },
    
    // OTP Management
    otp: {
      type: String,
      select: false
    },
    
    otpExpiry: {
      type: Date,
      select: false
    },
    
    otpAttempts: {
      type: Number,
      default: 0,
      select: false
    },
    
    lastOtpSent: {
      type: Date,
      select: false
    },
    
    // Google Sign-In
    googleId: {
      type: String,
      sparse: true,
      index: true
    },
    
    googleEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    
    profilePicture: {
      type: String,
      trim: true
    },
    
    // Spiritual Progress
    japa: {
      dailyTarget: { type: Number, default: 16 },
      completed: { type: Number, default: 0 },
      streak: { type: Number, default: 0 }
    },
    
    // Activity Tracking
    totalCouponsGenerated: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalEventsAttended: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalDonations: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: function (_: unknown, ret: any) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        delete ret.otp;
        delete ret.otpExpiry;
        delete ret.otpAttempts;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// ==================== INDEXES ====================

userSchema.index({ mobileNumber: 1 });
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Hash password before saving
userSchema.pre('save', async function(next) {
  const user = this as IUser;
  
  // Only hash password if it's modified
  if (!user.isModified('password')) return next();
  
  if (user.password) {
    try {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    } catch (error) {
      return next(error as Error);
    }
  }
  
  next();
});

// Calculate profile completion before saving
userSchema.pre('save', function(next) {
  const user = this as IUser;
  user.profileCompletionPercentage = user.calculateProfileCompletion();
  user.isProfileComplete = user.profileCompletionPercentage === 100;
  next();
});

// ==================== INSTANCE METHODS ====================

// Compare password for authentication
userSchema.methods.comparePassword = async function(
  candidatePassword: string
): Promise<boolean> {
  try {
    if (!this.password) return false;
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    return false;
  }
};

// Generate OTP
userSchema.methods.generateOTP = function(): string {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = otp;
  this.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  this.otpAttempts = 0;
  this.lastOtpSent = new Date();
  return otp;
};

// Validate OTP
userSchema.methods.isOTPValid = function(otp: string): boolean {
  if (!this.otp || !this.otpExpiry) return false;
  if (this.otpAttempts >= 3) return false;
  if (new Date() > this.otpExpiry) return false;
  return this.otp === otp;
};

// Calculate profile completion percentage
userSchema.methods.calculateProfileCompletion = function(): number {
  const fields = [
    'fullName',
    'dateOfBirth',
    'gender',
    'occupation',
    'email',
    'address.line1',
    'address.city',
    'address.state',
    'address.pincode'
  ];
  
  let completedFields = 0;
  
  fields.forEach(field => {
    const keys = field.split('.');
    let value: any = this;
    
    for (const key of keys) {
      value = value?.[key];
    }
    
    if (value !== undefined && value !== null && value !== '') {
      completedFields++;
    }
  });
  
  return Math.round((completedFields / fields.length) * 100);
};

// Get public profile (safe to send to client)
userSchema.methods.getPublicProfile = function(): Partial<IUser> {
  return {
    _id: this._id,
    mobileNumber: this.mobileNumber,
    email: this.email,
    fullName: this.fullName,
    profilePicture: this.profilePicture,
    gender: this.gender,
    language: this.language,
    isProfileComplete: this.isProfileComplete,
    profileCompletionPercentage: this.profileCompletionPercentage,
    totalCouponsGenerated: this.totalCouponsGenerated,
    totalEventsAttended: this.totalEventsAttended,
    createdAt: this.createdAt
  };
};

// ==================== STATIC METHODS ====================

// Find user by mobile number
userSchema.statics.findByMobile = function(
  mobileNumber: string
): Promise<IUser | null> {
  return this.findOne({ mobileNumber, isActive: true });
};

// Find user by email
userSchema.statics.findByEmail = function(
  email: string
): Promise<IUser | null> {
  return this.findOne({ email, isActive: true });
};

// Find user by Google ID
userSchema.statics.findByGoogleId = function(
  googleId: string
): Promise<IUser | null> {
  return this.findOne({ googleId, isActive: true });
};

// Get active users count
userSchema.statics.getActiveUsersCount = function(): Promise<number> {
  return this.countDocuments({ isActive: true });
};

// Get users registered today
userSchema.statics.getTodayRegistrations = function(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return this.countDocuments({
    createdAt: { $gte: today },
    isActive: true
  });
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for age
userSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Virtual for full address
userSchema.virtual('fullAddress').get(function() {
  const parts = [
    this.address?.line1,
    this.address?.line2,
    this.address?.line3,
    this.address?.line4,
    this.address?.city,
    this.address?.state,
    this.address?.pincode
  ].filter(Boolean);
  
  return parts.length > 0 ? parts.join(', ') : null;
});


// ==================== EXPORT MODEL ====================

interface IUserModel extends Model<IUser> {
  findByMobile(mobileNumber: string): Promise<IUser | null>;
  findByEmail(email: string): Promise<IUser | null>;
  findByGoogleId(googleId: string): Promise<IUser | null>;
  getActiveUsersCount(): Promise<number>;
  getTodayRegistrations(): Promise<number>;
}

const User = mongoose.model<IUser, IUserModel>('User', userSchema);

export default User;

/**
 * USAGE EXAMPLES:
 * 
 * // Create new user
 * const user = await User.create({
 *   mobileNumber: '9876543210',
 *   countryCode: '+91'
 * });
 * 
 * // Generate OTP
 * const otp = user.generateOTP();
 * await user.save();
 * 
 * // Verify OTP
 * if (user.isOTPValid(enteredOtp)) {
 *   user.isVerified = true;
 *   await user.save();
 * }
 * 
 * // Find by mobile
 * const user = await User.findByMobile('9876543210');
 * 
 * // Compare password
 * const isMatch = await user.comparePassword('password123');
 * 
 * // Get public profile
 * const publicProfile = user.getPublicProfile();
 * 
 * // Update profile
 * user.fullName = 'Abhishek Agarwal';
 * user.email = 'abhishek@example.com';
 * await user.save();
 * 
 * // Get stats
 * const activeUsers = await User.getActiveUsersCount();
 * const todayRegistrations = await User.getTodayRegistrations();
 */