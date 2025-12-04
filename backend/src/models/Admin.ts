import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * Admin Model for ISKCON Bhopal App
 * Handles three types of admin users:
 * 1. Super Admin - Full access to all features
 * 2. Admin - Upload darshan, lectures, manage coupons
 * 3. Sub-Admin - Scan coupons only
 */

// Admin Role Enum
export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  SUB_ADMIN = 'sub_admin'
}

// Admin Permissions
export interface AdminPermissions {
  // User Management
  canManageUsers: boolean;
  canViewUsers: boolean;
  
  // Admin Management
  canManageAdmins: boolean;
  canViewAdmins: boolean;
  
  // Coupon Management
  canGenerateCoupons: boolean;
  canScanCoupons: boolean;
  canManageCoupons: boolean;
  canViewCoupons: boolean;
  
  // Darshan Management
  canUploadDarshan: boolean;
  canDeleteDarshan: boolean;
  canViewDarshan: boolean;
  
  // Festival Management
  canManageFestivals: boolean;
  canViewFestivals: boolean;
  
  // Event Management
  canManageEvents: boolean;
  canViewEvents: boolean;
  
  // Lecture Management
  canUploadLectures: boolean;
  canDeleteLectures: boolean;
  canViewLectures: boolean;
  
  // Sankirtan Request Management
  canManageSankirtanRequests: boolean;
  canViewSankirtanRequests: boolean;
  
  // Books Management
  canManageBooks: boolean;
  canViewBooks: boolean;
  
  // Gita Management
  canManageGita: boolean;
  canViewGita: boolean;
  
  // Analytics
  canViewAnalytics: boolean;
  canExportData: boolean;
  
  // Settings
  canManageSettings: boolean;
}

// Admin Interface
export interface IAdmin extends Document {
  // Basic Information
  name: string;
  email: string;
  mobileNumber: string;
  password: string;
  
  // Role & Permissions
  role: AdminRole;
  permissions: AdminPermissions;
  
  // Authentication
  isActive: boolean;
  isEmailVerified: boolean;
  lastLogin?: Date;
  
  // Password Reset
  resetPasswordToken?: string;
  resetPasswordExpiry?: Date;
  
  // Profile
  profilePicture?: string;
  
  // Activity Tracking
  totalCouponsScanned: number;
  totalDarshanUploaded: number;
  totalLecturesUploaded: number;
  totalFestivalsCreated: number;
  
  // Created By (for audit trail)
  createdBy?: mongoose.Types.ObjectId;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  hasPermission(permission: keyof AdminPermissions): boolean;
  canAccessResource(resource: string, action: string): boolean;
  generateResetToken(): string;
  getPublicProfile(): Partial<IAdmin>;
}

// Admin Schema
const adminSchema = new Schema<IAdmin>(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: function(v: string) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: 'Please enter a valid email address'
      },
      index: true
    },
    
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      validate: {
        validator: function(v: string) {
          return /^[0-9]{10}$/.test(v);
        },
        message: 'Mobile number must be 10 digits'
      },
      index: true
    },
    
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false
    },
    
    // Role & Permissions
    role: {
      type: String,
      enum: Object.values(AdminRole),
      required: [true, 'Role is required'],
      default: AdminRole.SUB_ADMIN
    },
    
    permissions: {
      // User Management
      canManageUsers: { type: Boolean, default: false },
      canViewUsers: { type: Boolean, default: false },
      
      // Admin Management
      canManageAdmins: { type: Boolean, default: false },
      canViewAdmins: { type: Boolean, default: false },
      
      // Coupon Management
      canGenerateCoupons: { type: Boolean, default: false },
      canScanCoupons: { type: Boolean, default: false },
      canManageCoupons: { type: Boolean, default: false },
      canViewCoupons: { type: Boolean, default: false },
      
      // Darshan Management
      canUploadDarshan: { type: Boolean, default: false },
      canDeleteDarshan: { type: Boolean, default: false },
      canViewDarshan: { type: Boolean, default: false },
      
      // Festival Management
      canManageFestivals: { type: Boolean, default: false },
      canViewFestivals: { type: Boolean, default: false },
      
      // Event Management
      canManageEvents: { type: Boolean, default: false },
      canViewEvents: { type: Boolean, default: false },
      
      // Lecture Management
      canUploadLectures: { type: Boolean, default: false },
      canDeleteLectures: { type: Boolean, default: false },
      canViewLectures: { type: Boolean, default: false },
      
      // Sankirtan Request Management
      canManageSankirtanRequests: { type: Boolean, default: false },
      canViewSankirtanRequests: { type: Boolean, default: false },
      
      // Books Management
      canManageBooks: { type: Boolean, default: false },
      canViewBooks: { type: Boolean, default: false },
      
      // Gita Management
      canManageGita: { type: Boolean, default: false },
      canViewGita: { type: Boolean, default: false },
      
      // Analytics
      canViewAnalytics: { type: Boolean, default: false },
      canExportData: { type: Boolean, default: false },
      
      // Settings
      canManageSettings: { type: Boolean, default: false }
    },
    
    // Authentication
    isActive: {
      type: Boolean,
      default: true
    },
    
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    
    lastLogin: {
      type: Date
    },
    
    // Password Reset
    resetPasswordToken: {
      type: String,
      select: false
    },
    
    resetPasswordExpiry: {
      type: Date,
      select: false
    },
    
    // Profile
    profilePicture: {
      type: String,
      trim: true
    },
    
    // Activity Tracking
    totalCouponsScanned: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalDarshanUploaded: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalLecturesUploaded: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalFestivalsCreated: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Created By
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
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
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpiry;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// ==================== INDEXES ====================

adminSchema.index({ email: 1 });
adminSchema.index({ mobileNumber: 1 });
adminSchema.index({ role: 1 });
adminSchema.index({ isActive: 1 });
adminSchema.index({ createdAt: -1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Hash password before saving
adminSchema.pre('save', async function(next) {
  const admin = this as IAdmin;
  
  // Only hash password if it's modified
  if (!admin.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(admin.password, salt);
  } catch (error) {
    return next(error as Error);
  }
  
  next();
});

// Set permissions based on role
adminSchema.pre('save', function(next) {
  const admin = this as IAdmin;
  
  // Only set permissions if role is modified or document is new
  if (!admin.isModified('role') && !admin.isNew) return next();
  
  // Set permissions based on role
  switch (admin.role) {
    case AdminRole.SUPER_ADMIN:
      // Super Admin has all permissions
      Object.keys(admin.permissions).forEach(key => {
        (admin.permissions as any)[key] = true;
      });
      break;
      
    case AdminRole.ADMIN:
      // Admin has limited permissions
      admin.permissions = {
        canManageUsers: false,
        canViewUsers: true,
        canManageAdmins: false,
        canViewAdmins: false,
        canGenerateCoupons: false,
        canScanCoupons: false,
        canManageCoupons: true, // Can make valid/invalid
        canViewCoupons: true,
        canUploadDarshan: true,
        canDeleteDarshan: false,
        canViewDarshan: true,
        canManageFestivals: false,
        canViewFestivals: true,
        canManageEvents: false,
        canViewEvents: true,
        canUploadLectures: true,
        canDeleteLectures: false,
        canViewLectures: true,
        canManageSankirtanRequests: false,
        canViewSankirtanRequests: true,
        canManageBooks: false,
        canViewBooks: true,
        canManageGita: false,
        canViewGita: true,
        canViewAnalytics: true,
        canExportData: false,
        canManageSettings: false
      };
      break;
      
    case AdminRole.SUB_ADMIN:
      // Sub-Admin can only scan coupons
      admin.permissions = {
        canManageUsers: false,
        canViewUsers: false,
        canManageAdmins: false,
        canViewAdmins: false,
        canGenerateCoupons: false,
        canScanCoupons: true, // Only permission
        canManageCoupons: false,
        canViewCoupons: true,
        canUploadDarshan: false,
        canDeleteDarshan: false,
        canViewDarshan: true,
        canManageFestivals: false,
        canViewFestivals: true,
        canManageEvents: false,
        canViewEvents: true,
        canUploadLectures: false,
        canDeleteLectures: false,
        canViewLectures: true,
        canManageSankirtanRequests: false,
        canViewSankirtanRequests: false,
        canManageBooks: false,
        canViewBooks: false,
        canManageGita: false,
        canViewGita: false,
        canViewAnalytics: false,
        canExportData: false,
        canManageSettings: false
      };
      break;
  }
  
  next();
});

// ==================== INSTANCE METHODS ====================

// Compare password for authentication
adminSchema.methods.comparePassword = async function(
  candidatePassword: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    return false;
  }
};

// Check if admin has specific permission
adminSchema.methods.hasPermission = function(
  permission: keyof AdminPermissions
): boolean {
  return this.permissions[permission] === true;
};

// Check if admin can access resource with action
adminSchema.methods.canAccessResource = function(
  resource: string,
  action: string
): boolean {
  // Super admin can access everything
  if (this.role === AdminRole.SUPER_ADMIN) return true;
  
  // Map resource and action to permission
  const permissionMap: { [key: string]: keyof AdminPermissions } = {
    'users:manage': 'canManageUsers',
    'users:view': 'canViewUsers',
    'admins:manage': 'canManageAdmins',
    'admins:view': 'canViewAdmins',
    'coupons:generate': 'canGenerateCoupons',
    'coupons:scan': 'canScanCoupons',
    'coupons:manage': 'canManageCoupons',
    'coupons:view': 'canViewCoupons',
    'darshan:upload': 'canUploadDarshan',
    'darshan:delete': 'canDeleteDarshan',
    'darshan:view': 'canViewDarshan',
    'festivals:manage': 'canManageFestivals',
    'festivals:view': 'canViewFestivals',
    'events:manage': 'canManageEvents',
    'events:view': 'canViewEvents',
    'lectures:upload': 'canUploadLectures',
    'lectures:delete': 'canDeleteLectures',
    'lectures:view': 'canViewLectures',
    'sankirtan:manage': 'canManageSankirtanRequests',
    'sankirtan:view': 'canViewSankirtanRequests',
    'books:manage': 'canManageBooks',
    'books:view': 'canViewBooks',
    'gita:manage': 'canManageGita',
    'gita:view': 'canViewGita',
    'analytics:view': 'canViewAnalytics',
    'data:export': 'canExportData',
    'settings:manage': 'canManageSettings'
  };
  
  const permissionKey = permissionMap[`${resource}:${action}`];
  return permissionKey ? this.hasPermission(permissionKey) : false;
};

// Generate password reset token
adminSchema.methods.generateResetToken = function(): string {
  const resetToken = Math.random().toString(36).substring(2, 15) + 
                     Math.random().toString(36).substring(2, 15);
  
  this.resetPasswordToken = resetToken;
  this.resetPasswordExpiry = new Date(Date.now() + 3600000); // 1 hour
  
  return resetToken;
};

// Get public profile
adminSchema.methods.getPublicProfile = function(): Partial<IAdmin> {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    mobileNumber: this.mobileNumber,
    role: this.role,
    permissions: this.permissions,
    profilePicture: this.profilePicture,
    isActive: this.isActive,
    lastLogin: this.lastLogin,
    totalCouponsScanned: this.totalCouponsScanned,
    totalDarshanUploaded: this.totalDarshanUploaded,
    totalLecturesUploaded: this.totalLecturesUploaded,
    createdAt: this.createdAt
  };
};

// ==================== STATIC METHODS ====================

// Find admin by email
adminSchema.statics.findByEmail = function(
  email: string
): Promise<IAdmin | null> {
  return this.findOne({ email: email.toLowerCase(), isActive: true });
};

// Find admin by mobile
adminSchema.statics.findByMobile = function(
  mobileNumber: string
): Promise<IAdmin | null> {
  return this.findOne({ mobileNumber, isActive: true });
};

// Get admins by role
adminSchema.statics.getByRole = function(
  role: AdminRole
): Promise<IAdmin[]> {
  return this.find({ role, isActive: true });
};

// Get all super admins
adminSchema.statics.getSuperAdmins = function(): Promise<IAdmin[]> {
  return this.find({ role: AdminRole.SUPER_ADMIN, isActive: true });
};

// Get active admins count
adminSchema.statics.getActiveAdminsCount = function(): Promise<number> {
  return this.countDocuments({ isActive: true });
};

// Get admins count by role
adminSchema.statics.getCountByRole = async function(): Promise<{
  superAdmin: number;
  admin: number;
  subAdmin: number;
}> {
  const counts = await this.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$role', count: { $sum: 1 } } }
  ]);
  
  const result = {
    superAdmin: 0,
    admin: 0,
    subAdmin: 0
  };
  
  counts.forEach(item => {
    if (item._id === AdminRole.SUPER_ADMIN) result.superAdmin = item.count;
    if (item._id === AdminRole.ADMIN) result.admin = item.count;
    if (item._id === AdminRole.SUB_ADMIN) result.subAdmin = item.count;
  });
  
  return result;
};

// ==================== EXPORT MODEL ====================

interface IAdminModel extends Model<IAdmin> {
  findByEmail(email: string): Promise<IAdmin | null>;
  findByMobile(mobileNumber: string): Promise<IAdmin | null>;
  getByRole(role: AdminRole): Promise<IAdmin[]>;
  getSuperAdmins(): Promise<IAdmin[]>;
  getActiveAdminsCount(): Promise<number>;
  getCountByRole(): Promise<{
    superAdmin: number;
    admin: number;
    subAdmin: number;
  }>;
}

const Admin = mongoose.model<IAdmin, IAdminModel>('Admin', adminSchema);

export default Admin;

/**
 * USAGE EXAMPLES:
 * 
 * // Create Super Admin
 * const superAdmin = await Admin.create({
 *   name: 'Super Admin',
 *   email: 'admin@iskconbhopal.com',
 *   mobileNumber: '9876543210',
 *   password: 'Admin@123456',
 *   role: AdminRole.SUPER_ADMIN
 * });
 * 
 * // Create Admin
 * const admin = await Admin.create({
 *   name: 'Temple Admin',
 *   email: 'temple@iskconbhopal.com',
 *   mobileNumber: '9876543211',
 *   password: 'Admin@123',
 *   role: AdminRole.ADMIN,
 *   createdBy: superAdmin._id
 * });
 * 
 * // Create Sub-Admin
 * const subAdmin = await Admin.create({
 *   name: 'Coupon Scanner',
 *   email: 'scanner@iskconbhopal.com',
 *   mobileNumber: '9876543212',
 *   password: 'Scanner@123',
 *   role: AdminRole.SUB_ADMIN,
 *   createdBy: superAdmin._id
 * });
 * 
 * // Check permission
 * if (admin.hasPermission('canUploadDarshan')) {
 *   // Allow upload
 * }
 * 
 * // Check resource access
 * if (admin.canAccessResource('darshan', 'upload')) {
 *   // Allow access
 * }
 * 
 * // Compare password
 * const isMatch = await admin.comparePassword('Admin@123');
 * 
 * // Get public profile
 * const profile = admin.getPublicProfile();
 * 
 * // Find by email
 * const foundAdmin = await Admin.findByEmail('admin@iskconbhopal.com');
 * 
 * // Get counts
 * const counts = await Admin.getCountByRole();
 * console.log(counts); // { superAdmin: 1, admin: 5, subAdmin: 10 }
 */