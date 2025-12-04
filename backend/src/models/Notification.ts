import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Notification Model for ISKCON Bhopal App
 * Manages push notifications sent to users
 * 
 * Features:
 * - Individual and broadcast notifications
 * - Scheduled notifications
 * - Delivery tracking
 * - Read/unread status
 * - Action buttons
 * - Rich media support
 * - Notification history
 */

// Notification Type Enum
export enum NotificationType {
  GENERAL = 'general',                       // General announcements
  COUPON = 'coupon',                         // Coupon generation reminders
  DARSHAN = 'darshan',                       // New darshan uploaded
  EVENT = 'event',                           // Event reminders
  FESTIVAL = 'festival',                     // Festival announcements
  LECTURE = 'lecture',                       // New lecture uploaded
  SANKIRTAN = 'sankirtan',                   // Sankirtan request updates
  GITA = 'gita',                             // Verse of the day
  BOOK = 'book',                             // New book added
  DONATION = 'donation',                     // Donation requests
  TEMPLE_UPDATE = 'temple_update',           // Temple timings, closures
  REMINDER = 'reminder',                     // General reminders
  ADMIN = 'admin',                           // Admin notifications
  SYSTEM = 'system'                          // System notifications
}

// Notification Priority Enum
export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

// Notification Status Enum
export enum NotificationStatus {
  DRAFT = 'draft',                 // Created but not sent
  SCHEDULED = 'scheduled',         // Scheduled for future
  SENDING = 'sending',             // Currently being sent
  SENT = 'sent',                   // Successfully sent
  DELIVERED = 'delivered',         // Delivered to device
  FAILED = 'failed',               // Failed to send
  CANCELLED = 'cancelled'          // Cancelled before sending
}

// Delivery Status Enum
export enum DeliveryStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  CLICKED = 'clicked'
}

// Action Button Interface
export interface ActionButton {
  text: string;
  action: string;              // e.g., 'open_coupon', 'view_darshan', 'open_url'
  url?: string;
  data?: any;
}

// Rich Media Interface
export interface RichMedia {
  imageUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  iconUrl?: string;
}

// Target Audience Interface
export interface TargetAudience {
  allUsers?: boolean;
  userIds?: mongoose.Types.ObjectId[];
  userSegment?: string;        // e.g., 'active_users', 'new_users'
  location?: {
    city?: string;
    state?: string;
    radius?: number;           // in kilometers
  };
  language?: string;           // 'en', 'hi'
  deviceType?: string;         // 'android', 'ios', 'web'
}

// Delivery Report Interface
export interface DeliveryReport {
  totalTargeted: number;
  sent: number;
  delivered: number;
  failed: number;
  opened: number;
  clicked: number;
  failureReasons?: {
    reason: string;
    count: number;
  }[];
}

// User Delivery Status Interface
export interface UserDeliveryStatus {
  user: mongoose.Types.ObjectId;
  status: DeliveryStatus;
  sentAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  clickedAt?: Date;
  errorMessage?: string;
  fcmResponse?: any;
}

// Notification Interface
export interface INotification extends Document {
  // Basic Information
  title: string;
  titleHindi?: string;
  body: string;
  bodyHindi?: string;
  
  // Type & Priority
  type: NotificationType;
  priority: NotificationPriority;
  status: NotificationStatus;
  
  // Target Audience
  targetAudience: TargetAudience;
  
  // Rich Media
  richMedia?: RichMedia;
  
  // Action Buttons
  actionButtons?: ActionButton[];
  
  // Navigation
  deepLink?: string;           // Deep link to specific screen
  externalUrl?: string;        // External URL to open
  data?: any;                  // Custom data payload
  
  // Scheduling
  scheduledFor?: Date;
  expiresAt?: Date;
  
  // Delivery
  sentAt?: Date;
  deliveryReport: DeliveryReport;
  userDeliveries: UserDeliveryStatus[];
  
  // Sound & Vibration
  sound?: string;              // 'default', 'custom.mp3'
  vibrate?: boolean;
  badge?: number;              // Badge count
  
  // Grouping
  groupKey?: string;           // For notification grouping
  tag?: string;                // Unique tag to replace notifications
  
  // Visibility
  isVisible: boolean;
  showInInbox: boolean;        // Show in notification inbox
  
  // Related Content
  relatedEntity?: {
    entityType: string;        // 'coupon', 'event', 'darshan', etc.
    entityId: mongoose.Types.ObjectId;
  };
  
  // Metadata
  createdBy: mongoose.Types.ObjectId;
  sentBy?: mongoose.Types.ObjectId;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  send(): Promise<void>;
  schedule(date: Date): Promise<void>;
  cancel(): Promise<void>;
  markAsRead(userId: mongoose.Types.ObjectId): Promise<void>;
  markAsClicked(userId: mongoose.Types.ObjectId): Promise<void>;
  updateDeliveryStatus(userId: mongoose.Types.ObjectId, status: DeliveryStatus): Promise<void>;
  getDeliveryStats(): DeliveryReport;
}

// Notification Schema
const notificationSchema = new Schema<INotification>(
  {
    // Basic Information
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    
    titleHindi: {
      type: String,
      trim: true,
      maxlength: [100, 'Hindi title cannot exceed 100 characters']
    },
    
    body: {
      type: String,
      required: [true, 'Notification body is required'],
      trim: true,
      maxlength: [500, 'Body cannot exceed 500 characters']
    },
    
    bodyHindi: {
      type: String,
      trim: true,
      maxlength: [500, 'Hindi body cannot exceed 500 characters']
    },
    
    // Type & Priority
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: [true, 'Notification type is required'],
      index: true
    },
    
    priority: {
      type: String,
      enum: Object.values(NotificationPriority),
      default: NotificationPriority.MEDIUM
    },
    
    status: {
      type: String,
      enum: Object.values(NotificationStatus),
      default: NotificationStatus.DRAFT,
      index: true
    },
    
    // Target Audience
    targetAudience: {
      allUsers: {
        type: Boolean,
        default: false
      },
      userIds: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
      }],
      userSegment: {
        type: String,
        trim: true
      },
      location: {
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        radius: { type: Number, min: 0 }
      },
      language: {
        type: String,
        enum: ['en', 'hi', 'both']
      },
      deviceType: {
        type: String,
        enum: ['android', 'ios', 'web', 'all']
      }
    },
    
    // Rich Media
    richMedia: {
      imageUrl: { type: String, trim: true },
      videoUrl: { type: String, trim: true },
      thumbnailUrl: { type: String, trim: true },
      iconUrl: { type: String, trim: true }
    },
    
    // Action Buttons
    actionButtons: [{
      text: {
        type: String,
        required: true,
        trim: true
      },
      action: {
        type: String,
        required: true,
        trim: true
      },
      url: { type: String, trim: true },
      data: { type: Schema.Types.Mixed }
    }],
    
    // Navigation
    deepLink: {
      type: String,
      trim: true
    },
    
    externalUrl: {
      type: String,
      trim: true
    },
    
    data: {
      type: Schema.Types.Mixed
    },
    
    // Scheduling
    scheduledFor: {
      type: Date,
      index: true
    },
    
    expiresAt: {
      type: Date
    },
    
    // Delivery
    sentAt: {
      type: Date
    },
    
    deliveryReport: {
      totalTargeted: {
        type: Number,
        default: 0,
        min: 0
      },
      sent: {
        type: Number,
        default: 0,
        min: 0
      },
      delivered: {
        type: Number,
        default: 0,
        min: 0
      },
      failed: {
        type: Number,
        default: 0,
        min: 0
      },
      opened: {
        type: Number,
        default: 0,
        min: 0
      },
      clicked: {
        type: Number,
        default: 0,
        min: 0
      },
      failureReasons: [{
        reason: { type: String, trim: true },
        count: { type: Number, min: 0 }
      }]
    },
    
    userDeliveries: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      status: {
        type: String,
        enum: Object.values(DeliveryStatus),
        default: DeliveryStatus.PENDING
      },
      sentAt: { type: Date },
      deliveredAt: { type: Date },
      readAt: { type: Date },
      clickedAt: { type: Date },
      errorMessage: { type: String, trim: true },
      fcmResponse: { type: Schema.Types.Mixed }
    }],
    
    // Sound & Vibration
    sound: {
      type: String,
      default: 'default',
      trim: true
    },
    
    vibrate: {
      type: Boolean,
      default: true
    },
    
    badge: {
      type: Number,
      min: 0
    },
    
    // Grouping
    groupKey: {
      type: String,
      trim: true
    },
    
    tag: {
      type: String,
      trim: true
    },
    
    // Visibility
    isVisible: {
      type: Boolean,
      default: true
    },
    
    showInInbox: {
      type: Boolean,
      default: true
    },
    
    // Related Content
    relatedEntity: {
      entityType: {
        type: String,
        enum: ['coupon', 'event', 'darshan', 'lecture', 'book', 'festival', 'sankirtan'],
        trim: true
      },
      entityId: {
        type: Schema.Types.ObjectId
      }
    },
    
    // Metadata
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    },
    
    sentBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: function(doc, ret) {
        Reflect.deleteProperty(ret, "__v");
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// ==================== INDEXES ====================

notificationSchema.index({ type: 1, status: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ scheduledFor: 1 });
notificationSchema.index({ 'targetAudience.userIds': 1 });
notificationSchema.index({ 'userDeliveries.user': 1 });
notificationSchema.index({ 'relatedEntity.entityType': 1, 'relatedEntity.entityId': 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Set initial delivery report totals
notificationSchema.pre('save', function(next) {
  if (this.isNew && this.targetAudience.userIds && this.targetAudience.userIds.length > 0) {
    this.deliveryReport.totalTargeted = this.targetAudience.userIds.length;
  }
  next();
});

// ==================== INSTANCE METHODS ====================

// Send notification
notificationSchema.methods.send = async function(): Promise<void> {
  if (this.status === NotificationStatus.SENT) {
    throw new Error('Notification already sent');
  }
  
  this.status = NotificationStatus.SENDING;
  this.sentAt = new Date();
  await this.save();
  
  // TODO: Implement actual FCM sending logic
  // This would integrate with Firebase Cloud Messaging
  
  this.status = NotificationStatus.SENT;
  await this.save();
};

// Schedule notification
notificationSchema.methods.schedule = async function(date: Date): Promise<void> {
  if (date <= new Date()) {
    throw new Error('Scheduled date must be in the future');
  }
  
  this.scheduledFor = date;
  this.status = NotificationStatus.SCHEDULED;
  await this.save();
};

// Cancel notification
notificationSchema.methods.cancel = async function(): Promise<void> {
  if (this.status === NotificationStatus.SENT) {
    throw new Error('Cannot cancel already sent notification');
  }
  
  this.status = NotificationStatus.CANCELLED;
  await this.save();
};

// Mark as read
notificationSchema.methods.markAsRead = async function(
  userId: mongoose.Types.ObjectId
): Promise<void> {
  const delivery = this.userDeliveries.find(
    (d: any) => d.user.toString() === userId.toString()
  );
  
  if (delivery && !delivery.readAt) {
    delivery.readAt = new Date();
    this.deliveryReport.opened += 1;
    await this.save();
  }
};

// Mark as clicked
notificationSchema.methods.markAsClicked = async function(
  userId: mongoose.Types.ObjectId
): Promise<void> {
  const delivery = this.userDeliveries.find(
    (d: any) => d.user.toString() === userId.toString()
  );
  
  if (delivery && !delivery.clickedAt) {
    delivery.clickedAt = new Date();
    delivery.status = DeliveryStatus.CLICKED;
    this.deliveryReport.clicked += 1;
    
    if (!delivery.readAt) {
      delivery.readAt = new Date();
      this.deliveryReport.opened += 1;
    }
    
    await this.save();
  }
};

// Update delivery status
notificationSchema.methods.updateDeliveryStatus = async function(
  userId: mongoose.Types.ObjectId,
  status: DeliveryStatus
): Promise<void> {
  const delivery = this.userDeliveries.find(
    (d: any) => d.user.toString() === userId.toString()
  );
  
  if (delivery) {
    delivery.status = status;
    
    if (status === DeliveryStatus.SENT && !delivery.sentAt) {
      delivery.sentAt = new Date();
      this.deliveryReport.sent += 1;
    } else if (status === DeliveryStatus.DELIVERED && !delivery.deliveredAt) {
      delivery.deliveredAt = new Date();
      this.deliveryReport.delivered += 1;
    } else if (status === DeliveryStatus.FAILED) {
      this.deliveryReport.failed += 1;
    }
    
    await this.save();
  }
};

// Get delivery statistics
notificationSchema.methods.getDeliveryStats = function(): DeliveryReport {
  return this.deliveryReport;
};

// ==================== STATIC METHODS ====================

// Get user's notifications
notificationSchema.statics.getUserNotifications = function(
  userId: mongoose.Types.ObjectId,
  limit?: number
): Promise<INotification[]> {
  const query = this.find({
    $or: [
      { 'targetAudience.allUsers': true },
      { 'targetAudience.userIds': userId }
    ],
    isVisible: true,
    showInInbox: true,
    status: NotificationStatus.SENT
  })
    .sort({ sentAt: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get unread count for user
notificationSchema.statics.getUnreadCount = async function(
  userId: mongoose.Types.ObjectId
): Promise<number> {
  return this.countDocuments({
    'userDeliveries': {
      $elemMatch: {
        user: userId,
        readAt: { $exists: false }
      }
    },
    isVisible: true,
    showInInbox: true,
    status: NotificationStatus.SENT
  });
};

// Get scheduled notifications
notificationSchema.statics.getScheduled = function(): Promise<INotification[]> {
  return this.find({
    status: NotificationStatus.SCHEDULED,
    scheduledFor: { $lte: new Date() }
  })
    .sort({ scheduledFor: 1 });
};

// Get recent notifications
notificationSchema.statics.getRecent = function(limit: number = 50): Promise<INotification[]> {
  return this.find({
    status: NotificationStatus.SENT,
    isVisible: true
  })
    .sort({ sentAt: -1 })
    .limit(limit)
    .populate('createdBy', 'name email');
};

// Get by type
notificationSchema.statics.getByType = function(
  type: NotificationType,
  limit?: number
): Promise<INotification[]> {
  const query = this.find({
    type,
    status: NotificationStatus.SENT,
    isVisible: true
  })
    .sort({ sentAt: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get statistics
notificationSchema.statics.getStats = async function(): Promise<any> {
  const stats = await this.aggregate([
    { $match: { status: NotificationStatus.SENT } },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalSent: { $sum: '$deliveryReport.sent' },
        totalDelivered: { $sum: '$deliveryReport.delivered' },
        totalOpened: { $sum: '$deliveryReport.opened' },
        totalClicked: { $sum: '$deliveryReport.clicked' },
        totalFailed: { $sum: '$deliveryReport.failed' }
      }
    }
  ]);
  
  const overall = await this.aggregate([
    { $match: { status: NotificationStatus.SENT } },
    {
      $group: {
        _id: null,
        totalNotifications: { $sum: 1 },
        totalSent: { $sum: '$deliveryReport.sent' },
        totalDelivered: { $sum: '$deliveryReport.delivered' },
        totalOpened: { $sum: '$deliveryReport.opened' },
        totalClicked: { $sum: '$deliveryReport.clicked' },
        totalFailed: { $sum: '$deliveryReport.failed' }
      }
    }
  ]);
  
  return {
    byType: stats,
    overall: overall[0] || {
      totalNotifications: 0,
      totalSent: 0,
      totalDelivered: 0,
      totalOpened: 0,
      totalClicked: 0,
      totalFailed: 0
    }
  };
};

// Mark all as read for user
notificationSchema.statics.markAllAsRead = async function(
  userId: mongoose.Types.ObjectId
): Promise<number> {
  const result = await this.updateMany(
    {
      'userDeliveries.user': userId,
      'userDeliveries.readAt': { $exists: false }
    },
    {
      $set: {
        'userDeliveries.$.readAt': new Date()
      }
    }
  );
  
  return result.modifiedCount;
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for delivery rate
notificationSchema.virtual('deliveryRate').get(function() {
  if (this.deliveryReport.totalTargeted === 0) return 0;
  return Math.round(
    (this.deliveryReport.delivered / this.deliveryReport.totalTargeted) * 100
  );
});

// Virtual for open rate
notificationSchema.virtual('openRate').get(function() {
  if (this.deliveryReport.delivered === 0) return 0;
  return Math.round(
    (this.deliveryReport.opened / this.deliveryReport.delivered) * 100
  );
});

// Virtual for click rate
notificationSchema.virtual('clickRate').get(function() {
  if (this.deliveryReport.opened === 0) return 0;
  return Math.round(
    (this.deliveryReport.clicked / this.deliveryReport.opened) * 100
  );
});

// ==================== EXPORT MODEL ====================

interface INotificationModel extends Model<INotification> {
  getUserNotifications(userId: mongoose.Types.ObjectId, limit?: number): Promise<INotification[]>;
  getUnreadCount(userId: mongoose.Types.ObjectId): Promise<number>;
  getScheduled(): Promise<INotification[]>;
  getRecent(limit?: number): Promise<INotification[]>;
  getByType(type: NotificationType, limit?: number): Promise<INotification[]>;
  getStats(): Promise<any>;
  markAllAsRead(userId: mongoose.Types.ObjectId): Promise<number>;
}

const Notification = mongoose.model<INotification, INotificationModel>(
  'Notification',
  notificationSchema
);

export default Notification;

/**
 * USAGE EXAMPLES:
 * 
 * // Send broadcast notification
 * const notification = await Notification.create({
 *   title: 'New Darshan Available',
 *   body: 'Morning Mangala Arati darshan photos are now available',
 *   type: NotificationType.DARSHAN,
 *   priority: NotificationPriority.MEDIUM,
 *   targetAudience: { allUsers: true },
 *   richMedia: { imageUrl: 'https://...' },
 *   deepLink: '/darshan/today',
 *   createdBy: adminId
 * });
 * await notification.send();
 * 
 * // Schedule notification
 * await notification.schedule(new Date('2025-11-15T06:00:00'));
 * 
 * // Send to specific users
 * const notification = await Notification.create({
 *   title: 'Your Coupon is Ready',
 *   body: 'Your prasadam coupon for Janmashtami is ready',
 *   type: NotificationType.COUPON,
 *   targetAudience: { userIds: [userId1, userId2] },
 *   actionButtons: [
 *     { text: 'View Coupon', action: 'open_coupon', data: { couponId } }
 *   ],
 *   createdBy: adminId
 * });
 * 
 * // Get user's notifications
 * const userNotifs = await Notification.getUserNotifications(userId, 20);
 * 
 * // Mark as read
 * await notification.markAsRead(userId);
 * 
 * // Mark as clicked
 * await notification.markAsClicked(userId);
 * 
 * // Get unread count
 * const unreadCount = await Notification.getUnreadCount(userId);
 * 
 * // Get statistics
 * const stats = await Notification.getStats();
 */