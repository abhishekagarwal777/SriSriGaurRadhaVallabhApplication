import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Sankirtan Request Model for ISKCON Bhopal App
 * Manages requests for home sankirtan programs (Harinam & Bhagavatam classes)
 * 
 * Features:
 * - Request form submission
 * - Status tracking (pending, approved, completed, cancelled)
 * - Assignment to devotees/coordinators
 * - Scheduling and reminders
 * - Feedback collection
 * - History tracking
 */

// Request Status Enum
export enum RequestStatus {
  PENDING = 'pending',           // Newly submitted, awaiting review
  REVIEWED = 'reviewed',         // Reviewed by admin, awaiting approval
  APPROVED = 'approved',         // Approved, awaiting assignment
  ASSIGNED = 'assigned',         // Assigned to devotees
  SCHEDULED = 'scheduled',       // Date/time confirmed
  CONFIRMED = 'confirmed',       // Confirmed by both parties
  IN_PROGRESS = 'in_progress',   // Program is happening
  COMPLETED = 'completed',       // Program finished successfully
  CANCELLED = 'cancelled',       // Cancelled by user or admin
  RESCHEDULED = 'rescheduled'    // Rescheduled to different date
}

// Program Type Enum
export enum ProgramType {
  HARINAM_SANKIRTAN = 'harinam_sankirtan',     // Chanting Hare Krishna
  BHAGAVATAM_CLASS = 'bhagavatam_class',       // Bhagavatam discourse
  BHAGAVAD_GITA_CLASS = 'bhagavad_gita_class', // Gita discourse
  KIRTAN = 'kirtan',                           // Devotional singing
  FULL_PROGRAM = 'full_program',               // Complete program with kirtan, class, prasadam
  FESTIVAL_PROGRAM = 'festival_program',       // Special festival celebration
  OTHER = 'other'                              // Other types
}

// Priority Level Enum
export enum PriorityLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

// Cancellation Source Enum
export enum CancellationSource {
  USER = 'user',
  ADMIN = 'admin',
  DEVOTEE = 'devotee',
  MUTUAL = 'mutual'
}

// Assigned Devotee Interface
export interface AssignedDevotee {
  name: string;
  mobileNumber: string;
  email?: string;
  role?: string;              // e.g., 'Lead', 'Speaker', 'Kirtan Leader'
  assignedAt: Date;
  confirmedAt?: Date;
}

// Feedback Interface
export interface ProgramFeedback {
  overallRating: number;      // 1-5 stars
  punctuality: number;        // 1-5
  quality: number;            // 1-5
  devoteesBehavior: number;   // 1-5
  wouldRecommend: boolean;
  comments?: string;
  submittedAt: Date;
}

// Sankirtan Request Interface
export interface ISankirtanRequest extends Document {
  // User Information
  user?: mongoose.Types.ObjectId;
  name: string;
  mobileNumber: string;
  email?: string;
  
  // Address Information
  address: {
    line1: string;
    line2?: string;
    line3?: string;
    line4?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
  };
  
  // Location
  location?: {
    latitude: number;
    longitude: number;
  };
  mapLink?: string;
  
  // Program Details
  programType: ProgramType;
  programTypeOther?: string;   // If type is 'other'
  
  // Preferred Schedule
  preferredDate: Date;
  preferredTime?: string;       // e.g., "6:00 PM"
  alternativeDates?: Date[];
  duration?: number;            // Expected duration in minutes
  
  // Actual Schedule (after confirmation)
  confirmedDate?: Date;
  confirmedTime?: string;
  confirmedDuration?: number;
  
  // Program Requirements
  expectedAttendees?: number;
  requiresPrasadam: boolean;
  prasadamCount?: number;
  requiresAudioSystem: boolean;
  requiresProjector: boolean;
  
  // Additional Details
  specialRequests?: string;
  additionalNotes?: string;
  occasion?: string;            // e.g., "Birthday", "Housewarming"
  
  // Status & Priority
  status: RequestStatus;
  priority: PriorityLevel;
  
  // Assignment
  assignedDevotees: AssignedDevotee[];
  coordinator?: {
    name: string;
    mobileNumber: string;
    email?: string;
  };
  
  // Tracking
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  assignedBy?: mongoose.Types.ObjectId;
  assignedAt?: Date;
  
  // Reminders
  remindersSent: {
    type: string;               // 'email', 'sms', 'notification'
    sentAt: Date;
    status: string;             // 'sent', 'delivered', 'failed'
  }[];
  
  // Completion
  completedAt?: Date;
  attendanceCount?: number;
  
  // Feedback
  feedback?: ProgramFeedback;
  
  // Cancellation
  cancelledAt?: Date;
  cancellationReason?: string;
  cancelledBy?: CancellationSource;
  
  // Rescheduling
  rescheduledFrom?: Date;
  rescheduledTo?: Date;
  rescheduledAt?: Date;
  reschedulingReason?: string;
  
  // Internal Notes
  adminNotes?: string;
  internalComments?: string;
  
  // Follow-up
  followUpRequired: boolean;
  followUpNotes?: string;
  followUpDate?: Date;
  
  // Reference
  referenceNumber: string;      // Unique reference number
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  approve(adminId: mongoose.Types.ObjectId): Promise<void>;
  assignDevotees(devotees: Omit<AssignedDevotee, 'assignedAt'>[], assignedBy: mongoose.Types.ObjectId): Promise<void>;
  confirm(date: Date, time: string): Promise<void>;
  complete(attendanceCount?: number): Promise<void>;
  cancel(reason: string, source: CancellationSource): Promise<void>;
  reschedule(newDate: Date, reason?: string): Promise<void>;
  addFeedback(feedbackData: Omit<ProgramFeedback, 'submittedAt'>): Promise<void>;
  sendReminder(type: string): Promise<void>;
  getTimelineHistory(): any[];
}

// Sankirtan Request Schema
const sankirtanRequestSchema = new Schema<ISankirtanRequest>(
  {
    // User Information
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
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
    
    email: {
      type: String,
      trim: true,
      lowercase: true,
      validate: {
        validator: function(v: string) {
          if (!v) return true;
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: 'Please enter a valid email'
      }
    },
    
    // Address Information
    address: {
      line1: {
        type: String,
        required: [true, 'Address line 1 is required'],
        trim: true
      },
      line2: { type: String, trim: true },
      line3: { type: String, trim: true },
      line4: { type: String, trim: true },
      landmark: { type: String, trim: true },
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true
      },
      state: {
        type: String,
        required: [true, 'State is required'],
        trim: true
      },
      pincode: {
        type: String,
        required: [true, 'Pincode is required'],
        trim: true,
        validate: {
          validator: function(v: string) {
            return /^[0-9]{6}$/.test(v);
          },
          message: 'Pincode must be 6 digits'
        }
      }
    },
    
    // Location
    location: {
      latitude: { type: Number },
      longitude: { type: Number }
    },
    
    mapLink: {
      type: String,
      trim: true
    },
    
    // Program Details
    programType: {
      type: String,
      enum: Object.values(ProgramType),
      required: [true, 'Program type is required'],
      index: true
    },
    
    programTypeOther: {
      type: String,
      trim: true
    },
    
    // Preferred Schedule
    preferredDate: {
      type: Date,
      required: [true, 'Preferred date is required'],
      index: true
    },
    
    preferredTime: {
      type: String,
      trim: true
    },
    
    alternativeDates: [{
      type: Date
    }],
    
    duration: {
      type: Number,
      min: 30,
      max: 480,
      default: 120
    },
    
    // Actual Schedule
    confirmedDate: {
      type: Date
    },
    
    confirmedTime: {
      type: String,
      trim: true
    },
    
    confirmedDuration: {
      type: Number,
      min: 30
    },
    
    // Program Requirements
    expectedAttendees: {
      type: Number,
      min: 1,
      default: 10
    },
    
    requiresPrasadam: {
      type: Boolean,
      default: false
    },
    
    prasadamCount: {
      type: Number,
      min: 0
    },
    
    requiresAudioSystem: {
      type: Boolean,
      default: false
    },
    
    requiresProjector: {
      type: Boolean,
      default: false
    },
    
    // Additional Details
    specialRequests: {
      type: String,
      trim: true,
      maxlength: [1000, 'Special requests cannot exceed 1000 characters']
    },
    
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Additional notes cannot exceed 2000 characters']
    },
    
    occasion: {
      type: String,
      trim: true
    },
    
    // Status & Priority
    status: {
      type: String,
      enum: Object.values(RequestStatus),
      default: RequestStatus.PENDING,
      index: true
    },
    
    priority: {
      type: String,
      enum: Object.values(PriorityLevel),
      default: PriorityLevel.MEDIUM,
      index: true
    },
    
    // Assignment
    assignedDevotees: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      mobileNumber: {
        type: String,
        required: true,
        trim: true
      },
      email: {
        type: String,
        trim: true
      },
      role: {
        type: String,
        trim: true
      },
      assignedAt: {
        type: Date,
        default: Date.now
      },
      confirmedAt: {
        type: Date
      }
    }],
    
    coordinator: {
      name: { type: String, trim: true },
      mobileNumber: { type: String, trim: true },
      email: { type: String, trim: true }
    },
    
    // Tracking
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    },
    
    reviewedAt: {
      type: Date
    },
    
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    },
    
    approvedAt: {
      type: Date
    },
    
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    },
    
    assignedAt: {
      type: Date
    },
    
    // Reminders
    remindersSent: [{
      type: {
        type: String,
        enum: ['email', 'sms', 'notification']
      },
      sentAt: {
        type: Date,
        default: Date.now
      },
      status: {
        type: String,
        enum: ['sent', 'delivered', 'failed'],
        default: 'sent'
      }
    }],
    
    // Completion
    completedAt: {
      type: Date
    },
    
    attendanceCount: {
      type: Number,
      min: 0
    },
    
    // Feedback
    feedback: {
      overallRating: {
        type: Number,
        min: 1,
        max: 5
      },
      punctuality: {
        type: Number,
        min: 1,
        max: 5
      },
      quality: {
        type: Number,
        min: 1,
        max: 5
      },
      devoteesBehavior: {
        type: Number,
        min: 1,
        max: 5
      },
      wouldRecommend: {
        type: Boolean
      },
      comments: {
        type: String,
        trim: true
      },
      submittedAt: {
        type: Date
      }
    },
    
    // Cancellation
    cancelledAt: {
      type: Date
    },
    
    cancellationReason: {
      type: String,
      trim: true
    },
    
    cancelledBy: {
      type: String,
      enum: Object.values(CancellationSource)
    },
    
    // Rescheduling
    rescheduledFrom: {
      type: Date
    },
    
    rescheduledTo: {
      type: Date
    },
    
    rescheduledAt: {
      type: Date
    },
    
    reschedulingReason: {
      type: String,
      trim: true
    },
    
    // Internal Notes
    adminNotes: {
      type: String,
      trim: true
    },
    
    internalComments: {
      type: String,
      trim: true
    },
    
    // Follow-up
    followUpRequired: {
      type: Boolean,
      default: false
    },
    
    followUpNotes: {
      type: String,
      trim: true
    },
    
    followUpDate: {
      type: Date
    },
    
    // Reference
    referenceNumber: {
      type: String,
      unique: true,
      uppercase: true,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: function(doc, ret) {
        if ("__v" in ret) delete (ret as any).__v;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// ==================== INDEXES ====================

sankirtanRequestSchema.index({ mobileNumber: 1, status: 1 });
sankirtanRequestSchema.index({ preferredDate: 1, status: 1 });
sankirtanRequestSchema.index({ status: 1, priority: 1 });
sankirtanRequestSchema.index({ referenceNumber: 1 });
sankirtanRequestSchema.index({ createdAt: -1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate reference number
sankirtanRequestSchema.pre('save', function(next) {
  if (!this.referenceNumber) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.referenceNumber = `SK-${timestamp}-${random}`;
  }
  next();
});

// Set default priority based on date
sankirtanRequestSchema.pre('save', function(next) {
  if (this.isNew) {
    const daysUntil = Math.ceil(
      (this.preferredDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysUntil <= 3) {
      this.priority = PriorityLevel.URGENT;
    } else if (daysUntil <= 7) {
      this.priority = PriorityLevel.HIGH;
    } else if (daysUntil <= 14) {
      this.priority = PriorityLevel.MEDIUM;
    } else {
      this.priority = PriorityLevel.LOW;
    }
  }
  next();
});

// ==================== INSTANCE METHODS ====================

// Approve request
sankirtanRequestSchema.methods.approve = async function(
  adminId: mongoose.Types.ObjectId
): Promise<void> {
  if (this.status !== RequestStatus.PENDING && this.status !== RequestStatus.REVIEWED) {
    throw new Error('Only pending or reviewed requests can be approved');
  }
  
  this.status = RequestStatus.APPROVED;
  this.approvedBy = adminId;
  this.approvedAt = new Date();
  await this.save();
};

// Assign devotees
sankirtanRequestSchema.methods.assignDevotees = async function(
  devotees: Omit<AssignedDevotee, 'assignedAt'>[],
  assignedBy: mongoose.Types.ObjectId
): Promise<void> {
  if (this.status !== RequestStatus.APPROVED) {
    throw new Error('Only approved requests can be assigned');
  }
  
  this.assignedDevotees = devotees.map(d => ({
    ...d,
    assignedAt: new Date()
  }));
  
  this.status = RequestStatus.ASSIGNED;
  this.assignedBy = assignedBy;
  this.assignedAt = new Date();
  await this.save();
};

// Confirm schedule
sankirtanRequestSchema.methods.confirm = async function(
  date: Date,
  time: string
): Promise<void> {
  if (this.status !== RequestStatus.ASSIGNED && this.status !== RequestStatus.SCHEDULED) {
    throw new Error('Only assigned or scheduled requests can be confirmed');
  }
  
  this.confirmedDate = date;
  this.confirmedTime = time;
  this.status = RequestStatus.CONFIRMED;
  await this.save();
};

// Complete program
sankirtanRequestSchema.methods.complete = async function(
  attendanceCount?: number
): Promise<void> {
  if (this.status !== RequestStatus.CONFIRMED && this.status !== RequestStatus.IN_PROGRESS) {
    throw new Error('Only confirmed or in-progress requests can be completed');
  }
  
  this.status = RequestStatus.COMPLETED;
  this.completedAt = new Date();
  
  if (attendanceCount) {
    this.attendanceCount = attendanceCount;
  }
  
  await this.save();
};

// Cancel request
sankirtanRequestSchema.methods.cancel = async function(
  reason: string,
  source: CancellationSource
): Promise<void> {
  if (this.status === RequestStatus.COMPLETED || this.status === RequestStatus.CANCELLED) {
    throw new Error('Cannot cancel completed or already cancelled requests');
  }
  
  this.status = RequestStatus.CANCELLED;
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  this.cancelledBy = source;
  await this.save();
};

// Reschedule request
sankirtanRequestSchema.methods.reschedule = async function(
  newDate: Date,
  reason?: string
): Promise<void> {
  if (this.status === RequestStatus.COMPLETED || this.status === RequestStatus.CANCELLED) {
    throw new Error('Cannot reschedule completed or cancelled requests');
  }
  
  this.rescheduledFrom = this.preferredDate;
  this.rescheduledTo = newDate;
  this.rescheduledAt = new Date();
  this.preferredDate = newDate;
  this.status = RequestStatus.RESCHEDULED;
  
  if (reason) {
    this.reschedulingReason = reason;
  }
  
  await this.save();
};

// Add feedback
sankirtanRequestSchema.methods.addFeedback = async function(
  feedbackData: Omit<ProgramFeedback, 'submittedAt'>
): Promise<void> {
  if (this.status !== RequestStatus.COMPLETED) {
    throw new Error('Only completed requests can receive feedback');
  }
  
  this.feedback = {
    ...feedbackData,
    submittedAt: new Date()
  };
  
  await this.save();
};

// Send reminder
sankirtanRequestSchema.methods.sendReminder = async function(
  type: string
): Promise<void> {
  this.remindersSent.push({
    type,
    sentAt: new Date(),
    status: 'sent'
  });
  
  await this.save();
};

// Get timeline history
sankirtanRequestSchema.methods.getTimelineHistory = function(): any[] {
  const timeline = [];
  
  timeline.push({
    event: 'Request Submitted',
    date: this.createdAt,
    status: RequestStatus.PENDING
  });
  
  if (this.reviewedAt) {
    timeline.push({
      event: 'Request Reviewed',
      date: this.reviewedAt,
      status: RequestStatus.REVIEWED
    });
  }
  
  if (this.approvedAt) {
    timeline.push({
      event: 'Request Approved',
      date: this.approvedAt,
      status: RequestStatus.APPROVED
    });
  }
  
  if (this.assignedAt) {
    timeline.push({
      event: 'Devotees Assigned',
      date: this.assignedAt,
      status: RequestStatus.ASSIGNED
    });
  }
  
  if (this.rescheduledAt) {
    timeline.push({
      event: 'Request Rescheduled',
      date: this.rescheduledAt,
      status: RequestStatus.RESCHEDULED
    });
  }
  
  if (this.completedAt) {
    timeline.push({
      event: 'Program Completed',
      date: this.completedAt,
      status: RequestStatus.COMPLETED
    });
  }
  
  if (this.cancelledAt) {
    timeline.push({
      event: 'Request Cancelled',
      date: this.cancelledAt,
      status: RequestStatus.CANCELLED
    });
  }
  
  return timeline.sort((a, b) => a.date.getTime() - b.date.getTime());
};

// ==================== STATIC METHODS ====================

// Get pending requests
sankirtanRequestSchema.statics.getPending = function(limit?: number): Promise<ISankirtanRequest[]> {
  const query = this.find({ status: RequestStatus.PENDING })
    .sort({ priority: -1, createdAt: 1 });
  
  if (limit) query.limit(limit);
  
  return query.populate('user', 'fullName mobileNumber');
};

// Get upcoming programs
sankirtanRequestSchema.statics.getUpcoming = function(limit?: number): Promise<ISankirtanRequest[]> {
  const query = this.find({
    status: { $in: [RequestStatus.CONFIRMED, RequestStatus.SCHEDULED] },
    preferredDate: { $gte: new Date() }
  })
    .sort({ preferredDate: 1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get requests by status
sankirtanRequestSchema.statics.getByStatus = function(
  status: RequestStatus,
  limit?: number
): Promise<ISankirtanRequest[]> {
  const query = this.find({ status })
    .sort({ createdAt: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get user's requests
sankirtanRequestSchema.statics.getUserRequests = function(
  userId: mongoose.Types.ObjectId,
  limit?: number
): Promise<ISankirtanRequest[]> {
  const query = this.find({ user: userId })
    .sort({ createdAt: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get by mobile number
sankirtanRequestSchema.statics.getByMobile = function(
  mobileNumber: string
): Promise<ISankirtanRequest[]> {
  return this.find({ mobileNumber })
    .sort({ createdAt: -1 });
};

// Get by reference number
sankirtanRequestSchema.statics.getByReference = function(
  referenceNumber: string
): Promise<ISankirtanRequest | null> {
  return this.findOne({ referenceNumber: referenceNumber.toUpperCase() });
};

// Get statistics
sankirtanRequestSchema.statics.getStats = async function(): Promise<any> {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  const overall = await this.aggregate([
    {
      $group: {
        _id: null,
        totalRequests: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', RequestStatus.COMPLETED] }, 1, 0] }
        },
        avgAttendance: { $avg: '$attendanceCount' },
        avgRating: { $avg: '$feedback.overallRating' }
      }
    }
  ]);
  
  return {
    byStatus: stats,
    overall: overall[0] || {
      totalRequests: 0,
      completed: 0,
      avgAttendance: 0,
      avgRating: 0
    }
  };
};

// Get requests requiring follow-up
sankirtanRequestSchema.statics.getFollowUpRequired = function(): Promise<ISankirtanRequest[]> {
  return this.find({
    followUpRequired: true,
    status: RequestStatus.COMPLETED
  })
    .sort({ followUpDate: 1, completedAt: 1 });
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for full address
sankirtanRequestSchema.virtual('fullAddress').get(function() {
  const parts = [
    this.address.line1,
    this.address.line2,
    this.address.line3,
    this.address.line4,
    this.address.landmark,
    this.address.city,
    this.address.state,
    this.address.pincode
  ].filter(Boolean);
  
  return parts.join(', ');
});

// Virtual for days until program
sankirtanRequestSchema.virtual('daysUntilProgram').get(function() {
  const now = new Date();
  const programDate = this.confirmedDate || this.preferredDate;
  const diff = programDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Virtual for is urgent
sankirtanRequestSchema.virtual('isUrgent').get(function() {
  return this.priority === PriorityLevel.URGENT || (this as any).daysUntilProgram <= 3;
});

// ==================== EXPORT MODEL ====================

interface ISankirtanRequestModel extends Model<ISankirtanRequest> {
  getPending(limit?: number): Promise<ISankirtanRequest[]>;
  getUpcoming(limit?: number): Promise<ISankirtanRequest[]>;
  getByStatus(status: RequestStatus, limit?: number): Promise<ISankirtanRequest[]>;
  getUserRequests(userId: mongoose.Types.ObjectId, limit?: number): Promise<ISankirtanRequest[]>;
  getByMobile(mobileNumber: string): Promise<ISankirtanRequest[]>;
  getByReference(referenceNumber: string): Promise<ISankirtanRequest | null>;
  getStats(): Promise<any>;
  getFollowUpRequired(): Promise<ISankirtanRequest[]>;
}

const SankirtanRequest = mongoose.model<ISankirtanRequest, ISankirtanRequestModel>(
  'SankirtanRequest',
  sankirtanRequestSchema
);

export default SankirtanRequest;

/**
 * USAGE EXAMPLES:
 * 
 * // Submit request
 * const request = await SankirtanRequest.create({
 *   name: 'Abhishek Agarwal',
 *   mobileNumber: '9876543210',
 *   email: 'abhishek@example.com',
 *   address: {
 *     line1: '123, Krishna Nagar',
 *     city: 'Bhopal',
 *     state: 'Madhya Pradesh',
 *     pincode: '462001'
 *   },
 *   programType: ProgramType.FULL_PROGRAM,
 *   preferredDate: new Date('2025-11-15'),
 *   preferredTime: '6:00 PM',
 *   expectedAttendees: 50,
 *   requiresPrasadam: true,
 *   prasadamCount: 50
 * });
 * 
 * // Approve request
 * await request.approve(adminId);
 * 
 * // Assign devotees
 * await request.assignDevotees([
 *   { name: 'Prabhu Das', mobileNumber: '9876543211', role: 'Speaker' },
 *   { name: 'Radha Devi', mobileNumber: '9876543212', role: 'Kirtan Leader' }
 * ], adminId);
 * 
 * // Confirm schedule
 * await request.confirm(new Date('2025-11-15'), '6:00 PM');
 * 
 * // Complete program
 * await request.complete(45);
 * 
 * // Add feedback
 * await request.addFeedback({
 *   overallRating: 5,
 *   punctuality: 5,
 *   quality: 5,
*   devoteesBehavior: 5,
 *   wouldRecommend: true,
 *   comments: 'Excellent program! Very inspiring.'
 * });
 * 
 * // Cancel request
 * await request.cancel('Family emergency', CancellationSource.USER);
 * 
 * // Reschedule
 * await request.reschedule(new Date('2025-11-20'), 'Host requested new date');
 * 
 * // Get pending requests
 * const pending = await SankirtanRequest.getPending(20);
 * 
 * // Get upcoming programs
 * const upcoming = await SankirtanRequest.getUpcoming(10);
 * 
 * // Get user's requests
 * const userRequests = await SankirtanRequest.getUserRequests(userId);
 * 
 * // Get by reference number
 * const request = await SankirtanRequest.getByReference('SK-ABC123-XYZ');
 * 
 * // Get timeline
 * const timeline = request.getTimelineHistory();
 * 
 * // Get statistics
 * const stats = await SankirtanRequest.getStats();
 */