// import mongoose, { Schema, Document } from 'mongoose';

// export interface IRegistration {
//   user: mongoose.Types.ObjectId;
//   date: Date;
// }

// export interface IEvent extends Document {
//   title: string;
//   description?: string;
//   startDate: Date;
//   endDate: Date;
//   location?: {
//     venueName?: string;
//     address?: string;
//   };
//   views: number;
//   shares: number;
//   registrations: IRegistration[];

//   incrementViews(): Promise<void>;
//   incrementShares(): Promise<void>;
//   reschedule(newStart: Date, newEnd: Date, reason?: string): Promise<void>;
// }

// const EventSchema = new Schema<IEvent>(
//   {
//     title: { type: String, required: true },
//     description: String,

//     startDate: { type: Date, required: true },
//     endDate: { type: Date, required: true },

//     location: {
//       venueName: { type: String },
//       address: { type: String },
//     },

//     views: { type: Number, default: 0 },
//     shares: { type: Number, default: 0 },

//     registrations: [
//       {
//         user: { type: Schema.Types.ObjectId, ref: "User" },
//         date: { type: Date, default: Date.now },
//       },
//     ],
//   },
//   { timestamps: true }
// );

// /* ------------------------ INSTANCE METHODS ------------------------ */

// EventSchema.methods.incrementViews = async function () {
//   this.views += 1;
//   await this.save();
// };

// EventSchema.methods.incrementShares = async function () {
//   this.shares += 1;
//   await this.save();
// };

// EventSchema.methods.reschedule = async function (newStart, newEnd, reason) {
//   this.startDate = newStart;
//   this.endDate = newEnd;
//   await this.save();
// };

// /* ------------------------ STATIC METHODS ------------------------ */

// // For recurring events
// EventSchema.statics.getRecurring = function () {
//   return this.find({ /* your recurring logic */ });
// };

// // Events with registrations
// EventSchema.statics.getWithRegistration = function () {
//   return this.find({ "registrations.0": { $exists: true } });
// };

// export const Event = mongoose.model<IEvent>("Event", EventSchema);























import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Event Model for ISKCON Bhopal App
 * Manages regular temple programs and events
 * 
 * Event Types:
 * - Sunday Program (Weekly Satsang)
 * - Saturday Youth Program
 * - Ekadashi Programs (Monthly)
 * - Guest Lectures
 * - Special Programs (Bhagavad Gita classes, etc.)
 */

// Event Type Enum
export enum EventType {
  SUNDAY_PROGRAM = 'sunday_program',           // Weekly Sunday satsang
  SATURDAY_YOUTH = 'saturday_youth',           // Youth program
  EKADASHI = 'ekadashi',                       // Monthly Ekadashi
  GUEST_LECTURE = 'guest_lecture',             // Special guest speakers
  BHAGAVATAM_CLASS = 'bhagavatam_class',       // Bhagavatam classes
  BHAGAVAD_GITA_CLASS = 'bhagavad_gita_class', // Gita classes
  KIRTAN_NIGHT = 'kirtan_night',               // Special kirtan events
  HARINAM_SANKIRTAN = 'harinam_sankirtan',     // Street kirtan
  PRASADAM_DISTRIBUTION = 'prasadam_distribution', // Community prasadam
  TEMPLE_TOUR = 'temple_tour',                 // Guided temple tours
  WORKSHOP = 'workshop',                       // Workshops & seminars
  RETREAT = 'retreat',                         // Spiritual retreats
  SPECIAL_PROGRAM = 'special_program'          // Other special programs
}

// Event Status Enum
export enum EventStatus {
  SCHEDULED = 'scheduled',     // Upcoming event
  ONGOING = 'ongoing',         // Currently happening
  COMPLETED = 'completed',     // Past event
  CANCELLED = 'cancelled',     // Cancelled event
  POSTPONED = 'postponed'      // Postponed to later date
}

// Recurrence Pattern Enum
export enum RecurrencePattern {
  NONE = 'none',               // One-time event
  DAILY = 'daily',             // Every day
  WEEKLY = 'weekly',           // Every week
  BIWEEKLY = 'biweekly',       // Every 2 weeks
  MONTHLY = 'monthly',         // Every month
  YEARLY = 'yearly'            // Every year
}

// Registration Settings Interface
export interface RegistrationSettings {
  isRegistrationRequired: boolean;
  maxCapacity?: number;
  currentRegistrations: number;
  registrationDeadline?: Date;
  allowWaitlist: boolean;
  waitlistCount: number;
  registrationFee?: number;
  isRegistrationOpen: boolean;
}

// Event Interface
export interface IEvent extends Document {
  // Basic Information
  title: string;
  titleHindi?: string;
  description?: string;
  descriptionHindi?: string;
  shortDescription?: string;
  
  // Event Details
  eventType: EventType;
  status: EventStatus;
  
  // Timing
  startDate: Date;
  endDate: Date;
  startTime: Date;
  endTime: Date;
  duration?: number;              // Duration in minutes
  
  // Recurrence
  recurrencePattern: RecurrencePattern;
  recurrenceEndDate?: Date;
  daysOfWeek?: number[];          // 0-6 (Sunday-Saturday)
  
  // Location
  venue: string;
  venueDetails?: string;
  venueAddress?: string;
  venueMapLink?: string;
  
  // Images & Media
  bannerImage?: string;
  thumbnailImage?: string;
  galleryImages?: string[];
  videoUrl?: string;              // YouTube/Vimeo link
  
  // Speaker/Host Information
  speaker?: {
    name: string;
    nameHindi?: string;
    title?: string;
    bio?: string;
    photo?: string;
  };
  
  // Program Details
  agenda?: {
    time: string;
    activity: string;
    activityHindi?: string;
    duration?: number;
  }[];
  
  // Registration
  registrationSettings: RegistrationSettings;
  
  // Contact Information
  contactPerson?: string;
  contactNumber?: string;
  contactEmail?: string;
  
  // Additional Information
  highlights?: string[];
  highlightsHindi?: string[];
  instructions?: string;
  instructionsHindi?: string;
  whatToBring?: string[];
  dressCode?: string;
  
  // Tags & Categories
  tags?: string[];
  categories?: string[];
  
  // SEO
  slug: string;
  
  // Visibility
  isPublished: boolean;
  isFeatured: boolean;
  isRecurring: boolean;
  
  // Engagement
  viewCount: number;
  registrationCount: number;
  attendanceCount: number;
  shareCount: number;
  
  // Notes
  notes?: string;
  cancellationReason?: string;
  
  // Metadata
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  
  // Timestamps
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  isUpcoming(): boolean;
  isOngoing(): boolean;
  isPast(): boolean;
  canRegister(): boolean;
  hasCapacity(): boolean;
  getRemainingCapacity(): number;
  incrementRegistration(): Promise<void>;
  decrementRegistration(): Promise<void>;
  incrementAttendance(): Promise<void>;
  cancel(reason?: string): Promise<void>;
  reschedule(newStartDate: Date, newEndDate: Date): Promise<void>;
}

// Event Schema
const eventSchema = new Schema<IEvent>(
  {
    // Basic Information
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    
    titleHindi: {
      type: String,
      trim: true,
      maxlength: [200, 'Hindi title cannot exceed 200 characters']
    },
    
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    
    descriptionHindi: {
      type: String,
      trim: true,
      maxlength: [5000, 'Hindi description cannot exceed 5000 characters']
    },
    
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'Short description cannot exceed 500 characters']
    },
    
    // Event Details
    eventType: {
      type: String,
      enum: Object.values(EventType),
      required: [true, 'Event type is required'],
      index: true
    },
    
    status: {
      type: String,
      enum: Object.values(EventStatus),
      default: EventStatus.SCHEDULED,
      index: true
    },
    
    // Timing
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
      index: true
    },
    
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function(this: IEvent, v: Date) {
          return v >= this.startDate;
        },
        message: 'End date must be after or equal to start date'
      }
    },
    
    startTime: {
      type: Date,
      required: [true, 'Start time is required']
    },
    
    endTime: {
      type: Date,
      required: [true, 'End time is required']
    },
    
    duration: {
      type: Number,
      min: 0
    },
    
    // Recurrence
    recurrencePattern: {
      type: String,
      enum: Object.values(RecurrencePattern),
      default: RecurrencePattern.NONE
    },
    
    recurrenceEndDate: {
      type: Date
    },
    
    daysOfWeek: [{
      type: Number,
      min: 0,
      max: 6
    }],
    
    // Location
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      default: 'ISKCON Bhopal'
    },
    
    venueDetails: {
      type: String,
      trim: true
    },
    
    venueAddress: {
      type: String,
      trim: true
    },
    
    venueMapLink: {
      type: String,
      trim: true
    },
    
    // Images & Media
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
    
    videoUrl: {
      type: String,
      trim: true
    },
    
    // Speaker/Host Information
    speaker: {
      name: { type: String, trim: true },
      nameHindi: { type: String, trim: true },
      title: { type: String, trim: true },
      bio: { type: String, trim: true },
      photo: { type: String, trim: true }
    },
    
    // Program Details
    agenda: [{
      time: { type: String, trim: true },
      activity: { type: String, trim: true },
      activityHindi: { type: String, trim: true },
      duration: { type: Number, min: 0 }
    }],
    
    // Registration
    registrationSettings: {
      isRegistrationRequired: {
        type: Boolean,
        default: false
      },
      maxCapacity: {
        type: Number,
        min: 0
      },
      currentRegistrations: {
        type: Number,
        default: 0,
        min: 0
      },
      registrationDeadline: {
        type: Date
      },
      allowWaitlist: {
        type: Boolean,
        default: false
      },
      waitlistCount: {
        type: Number,
        default: 0,
        min: 0
      },
      registrationFee: {
        type: Number,
        min: 0,
        default: 0
      },
      isRegistrationOpen: {
        type: Boolean,
        default: true
      }
    },
    
    // Contact Information
    contactPerson: {
      type: String,
      trim: true
    },
    
    contactNumber: {
      type: String,
      trim: true
    },
    
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    
    // Additional Information
    highlights: [{
      type: String,
      trim: true
    }],
    
    highlightsHindi: [{
      type: String,
      trim: true
    }],
    
    instructions: {
      type: String,
      trim: true
    },
    
    instructionsHindi: {
      type: String,
      trim: true
    },
    
    whatToBring: [{
      type: String,
      trim: true
    }],
    
    dressCode: {
      type: String,
      trim: true
    },
    
    // Tags & Categories
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    
    categories: [{
      type: String,
      trim: true
    }],
    
    // SEO
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true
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
    
    isRecurring: {
      type: Boolean,
      default: false
    },
    
    // Engagement
    viewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    registrationCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    attendanceCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    shareCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Notes
    notes: {
      type: String,
      trim: true
    },
    
    cancellationReason: {
      type: String,
      trim: true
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
    },
    
    // Timestamps
    publishedAt: {
      type: Date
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

eventSchema.index({ startDate: 1, status: 1 });
eventSchema.index({ eventType: 1, isPublished: 1 });
eventSchema.index({ startDate: 1, endDate: 1 });
eventSchema.index({ slug: 1 });
eventSchema.index({ tags: 1 });
eventSchema.index({ isRecurring: 1, recurrencePattern: 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate slug
eventSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isNew) {
    const titleSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    const dateStr = new Date(this.startDate).toISOString().split('T')[0];
    this.slug = `${dateStr}-${titleSlug}`;
  }
  next();
});

// Auto-update status based on dates
eventSchema.pre('save', function(next) {
  if (this.status !== EventStatus.CANCELLED && this.status !== EventStatus.POSTPONED) {
    const now = new Date();
    
    if (now < this.startDate) {
      this.status = EventStatus.SCHEDULED;
    } else if (now >= this.startDate && now <= this.endDate) {
      this.status = EventStatus.ONGOING;
    } else if (now > this.endDate) {
      this.status = EventStatus.COMPLETED;
    }
  }
  next();
});

// Calculate duration if not set
eventSchema.pre('save', function(next) {
  if (!this.duration && this.startTime && this.endTime) {
    const diff = this.endTime.getTime() - this.startTime.getTime();
    this.duration = Math.round(diff / (1000 * 60)); // minutes
  }
  next();
});

// Set isRecurring flag
eventSchema.pre('save', function(next) {
  this.isRecurring = this.recurrencePattern !== RecurrencePattern.NONE;
  next();
});

// ==================== INSTANCE METHODS ====================

// Check if event is upcoming
eventSchema.methods.isUpcoming = function(): boolean {
  return new Date() < this.startDate && this.status === EventStatus.SCHEDULED;
};

// Check if event is ongoing
eventSchema.methods.isOngoing = function(): boolean {
  const now = new Date();
  return now >= this.startDate && now <= this.endDate && this.status === EventStatus.ONGOING;
};

// Check if event is past
eventSchema.methods.isPast = function(): boolean {
  return new Date() > this.endDate || this.status === EventStatus.COMPLETED;
};

// Check if registration is allowed
eventSchema.methods.canRegister = function(): boolean {
  if (!this.registrationSettings.isRegistrationRequired) return false;
  if (!this.registrationSettings.isRegistrationOpen) return false;
  if (this.isPast()) return false;
  if (this.status === EventStatus.CANCELLED) return false;
  
  if (this.registrationSettings.registrationDeadline) {
    if (new Date() > this.registrationSettings.registrationDeadline) return false;
  }
  
  return this.hasCapacity() || this.registrationSettings.allowWaitlist;
};

// Check if event has capacity
eventSchema.methods.hasCapacity = function(): boolean {
  if (!this.registrationSettings.maxCapacity) return true;
  return this.registrationSettings.currentRegistrations < this.registrationSettings.maxCapacity;
};

// Get remaining capacity
eventSchema.methods.getRemainingCapacity = function(): number {
  if (!this.registrationSettings.maxCapacity) return Infinity;
  return Math.max(0, this.registrationSettings.maxCapacity - this.registrationSettings.currentRegistrations);
};

// Increment registration count
eventSchema.methods.incrementRegistration = async function(): Promise<void> {
  if (this.hasCapacity()) {
    this.registrationSettings.currentRegistrations += 1;
    this.registrationCount += 1;
  } else if (this.registrationSettings.allowWaitlist) {
    this.registrationSettings.waitlistCount += 1;
  } else {
    throw new Error('Event is full and waitlist is not allowed');
  }
  await this.save();
};

// Decrement registration count
eventSchema.methods.decrementRegistration = async function(): Promise<void> {
  if (this.registrationSettings.currentRegistrations > 0) {
    this.registrationSettings.currentRegistrations -= 1;
    this.registrationCount = Math.max(0, this.registrationCount - 1);
    await this.save();
  }
};

// Increment attendance count
eventSchema.methods.incrementAttendance = async function(): Promise<void> {
  this.attendanceCount += 1;
  await this.save();
};

// Cancel event
eventSchema.methods.cancel = async function(reason?: string): Promise<void> {
  this.status = EventStatus.CANCELLED;
  if (reason) {
    this.cancellationReason = reason;
  }
  await this.save();
};

// Reschedule event
eventSchema.methods.reschedule = async function(
  newStartDate: Date,
  newEndDate: Date
): Promise<void> {
  this.startDate = newStartDate;
  this.endDate = newEndDate;
  this.status = EventStatus.SCHEDULED;
  await this.save();
};

// ==================== STATIC METHODS ====================

// Get upcoming events
eventSchema.statics.getUpcoming = function(limit: number = 10): Promise<IEvent[]> {
  return this.find({
    status: EventStatus.SCHEDULED,
    isPublished: true,
    startDate: { $gte: new Date() }
  })
    .sort({ startDate: 1 })
    .limit(limit);
};

// Get today's events
eventSchema.statics.getTodaysEvents = function(): Promise<IEvent[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return this.find({
    startDate: { $gte: today, $lt: tomorrow },
    isPublished: true,
    status: { $ne: EventStatus.CANCELLED }
  })
    .sort({ startTime: 1 });
};

// Get events by type
eventSchema.statics.getByType = function(
  type: EventType,
  limit?: number
): Promise<IEvent[]> {
  const query = this.find({
    eventType: type,
    isPublished: true,
    startDate: { $gte: new Date() },
    status: { $ne: EventStatus.CANCELLED }
  })
    .sort({ startDate: 1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get featured events
eventSchema.statics.getFeatured = function(limit: number = 5): Promise<IEvent[]> {
  return this.find({
    isFeatured: true,
    isPublished: true,
    startDate: { $gte: new Date() },
    status: { $ne: EventStatus.CANCELLED }
  })
    .sort({ startDate: 1 })
    .limit(limit);
};

// Get calendar events for month
eventSchema.statics.getCalendar = function(
  year: number,
  month: number
): Promise<IEvent[]> {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);
  
  return this.find({
    startDate: { $gte: startDate, $lte: endDate },
    isPublished: true,
    status: { $ne: EventStatus.CANCELLED }
  })
    .sort({ startDate: 1 });
};

// Get event by slug
eventSchema.statics.getBySlug = function(slug: string): Promise<IEvent | null> {
  return this.findOne({ 
    slug, 
    isPublished: true 
  })
    .populate('createdBy', 'name email');
};

// Get recurring events
eventSchema.statics.getRecurring = function(): Promise<IEvent[]> {
  return this.find({
    isRecurring: true,
    isPublished: true,
    status: { $ne: EventStatus.CANCELLED }
  })
    .sort({ startDate: 1 });
};

// Get events requiring registration
eventSchema.statics.getWithRegistration = function(): Promise<IEvent[]> {
  return this.find({
    'registrationSettings.isRegistrationRequired': true,
    'registrationSettings.isRegistrationOpen': true,
    isPublished: true,
    startDate: { $gte: new Date() },
    status: { $ne: EventStatus.CANCELLED }
  })
    .sort({ startDate: 1 });
};

// Search events
eventSchema.statics.search = function(
  query: string,
  limit?: number
): Promise<IEvent[]> {
  const searchQuery = this.find({
    $or: [
      { title: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } }
    ],
    isPublished: true,
    status: { $ne: EventStatus.CANCELLED }
  })
    .sort({ startDate: 1 });
  
  if (limit) searchQuery.limit(limit);
  
  return searchQuery;
};

// Get event statistics
eventSchema.statics.getStats = async function(): Promise<any> {
  const stats = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: '$eventType',
        count: { $sum: 1 },
        totalRegistrations: { $sum: '$registrationCount' },
        totalAttendance: { $sum: '$attendanceCount' },
        avgAttendance: { $avg: '$attendanceCount' }
      }
    }
  ]);
  
  const overall = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: null,
        totalEvents: { $sum: 1 },
        totalRegistrations: { $sum: '$registrationCount' },
        totalAttendance: { $sum: '$attendanceCount' },
        totalViews: { $sum: '$viewCount' }
      }
    }
  ]);
  
  return {
    byType: stats,
    overall: overall[0] || {
      totalEvents: 0,
      totalRegistrations: 0,
      totalAttendance: 0,
      totalViews: 0
    }
  };
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for days until event
eventSchema.virtual('daysUntilEvent').get(function() {
  const now = new Date();
  const diff = this.startDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Virtual for formatted date
eventSchema.virtual('formattedDate').get(function() {
  return this.startDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for formatted time
eventSchema.virtual('formattedTime').get(function() {
  const start = this.startTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });
  const end = this.endTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });
  return `${start} - ${end}`;
});

// Virtual for occupancy percentage
eventSchema.virtual('occupancyPercentage').get(function() {
  if (!this.registrationSettings.maxCapacity) return 0;
  return Math.round(
    (this.registrationSettings.currentRegistrations / this.registrationSettings.maxCapacity) * 100
  );
});

// ==================== EXPORT MODEL ====================

interface IEventModel extends Model<IEvent> {
  getUpcoming(limit?: number): Promise<IEvent[]>;
  getTodaysEvents(): Promise<IEvent[]>;
  getByType(type: EventType, limit?: number): Promise<IEvent[]>;
  getFeatured(limit?: number): Promise<IEvent[]>;
  getCalendar(year: number, month: number): Promise<IEvent[]>;
  getBySlug(slug: string): Promise<IEvent | null>;
  getRecurring(): Promise<IEvent[]>;
  getWithRegistration(): Promise<IEvent[]>;
  search(query: string, limit?: number): Promise<IEvent[]>;
  getStats(): Promise<any>;
}

const Event = mongoose.model<IEvent, IEventModel>('Event', eventSchema);

export default Event;

/**
 * USAGE EXAMPLES:
 * 
 * // Create Sunday Program
 * const sundayProgram = await Event.create({
 *   title: 'Sunday Satsang',
 *   eventType: EventType.SUNDAY_PROGRAM,
 *   startDate: new Date('2025-11-03'),
 *   endDate: new Date('2025-11-03'),
 *   startTime: new Date('2025-11-03T10:00:00'),
 *   endTime: new Date('2025-11-03T13:00:00'),
 *   recurrencePattern: RecurrencePattern.WEEKLY,
 *   daysOfWeek: [0], // Sunday
 *   agenda: [
 *     { time: '10:00 AM', activity: 'Kirtan' },
 *     { time: '11:00 AM', activity: 'Bhagavatam Class' },
 *     { time: '12:00 PM', activity: 'Arati' },
 *     { time: '12:30 PM', activity: 'Prasadam' }
 *   ],
 *   createdBy: adminId,
 *   isPublished: true
 * });
 * 
 * // Get upcoming events
 * const upcoming = await Event.getUpcoming(10);
 * 
 * // Register for event
 * if (event.canRegister()) {
 *   await event.incrementRegistration();
 * }
 * 
 * // Get today's events
 * const todaysEvents = await Event.getTodaysEvents();
 * 
 * // Get calendar
 * const calendar = await Event.getCalendar(2025, 11);
 */