import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Darshan Model for ISKCON Bhopal App
 * Manages daily darshan photo galleries
 * 
 * Darshan Types:
 * - Mangala Arati (Morning darshan - 4:30 AM)
 * - Sringar Arati (Deity decoration - 7:15 AM)
 * - Raj Bhog Arati (Afternoon - 12:30 PM)
 * - Uthapan Arati (Evening - 4:30 PM)
 * - Gaur Arati (Evening - 7:00 PM)
 * - Shayan Arati (Night - 8:30 PM)
 * - Festival Darshan (Special occasions)
 */

// Darshan Type Enum
export enum DarshanType {
  MANGALA_ARATI = 'mangala_arati',           // Morning 4:30 AM
  SRINGAR_ARATI = 'sringar_arati',           // Morning 7:15 AM
  RAJ_BHOG_ARATI = 'raj_bhog_arati',         // Afternoon 12:30 PM
  UTHAPAN_ARATI = 'uthapan_arati',           // Evening 4:30 PM
  GAUR_ARATI = 'gaur_arati',                 // Evening 7:00 PM
  SHAYAN_ARATI = 'shayan_arati',             // Night 8:30 PM
  FESTIVAL_DARSHAN = 'festival_darshan',     // Special festivals
  SPECIAL_DARSHAN = 'special_darshan'        // Other special occasions
}

// Darshan Status Enum
export enum DarshanStatus {
  DRAFT = 'draft',               // Uploaded but not published
  PUBLISHED = 'published',       // Visible to users
  ARCHIVED = 'archived',         // Old darshan, archived
  DELETED = 'deleted'            // Soft deleted
}

// Image Interface
export interface DarshanImage {
  url: string;                   // Image URL
  thumbnailUrl?: string;         // Thumbnail URL
  caption?: string;              // Image caption
  captionHindi?: string;         // Hindi caption
  order: number;                 // Display order
  width?: number;                // Image width
  height?: number;               // Image height
  fileSize?: number;             // File size in bytes
  uploadedAt: Date;              // Upload timestamp
}

// Darshan Interface
export interface IDarshan extends Document {
  // Basic Information
  title: string;
  titleHindi?: string;
  description?: string;
  descriptionHindi?: string;
  
  // Darshan Details
  darshanDate: Date;
  darshanType: DarshanType;
  status: DarshanStatus;
  
  // Images
  images: DarshanImage[];
  coverImage?: string;           // Main cover image URL
  
  // Timing
  darshanTime?: Date;            // Actual time of darshan
  
  // Festival Association (optional)
  festival?: mongoose.Types.ObjectId;
  festivalName?: string;
  
  // Metadata
  location?: string;             // Temple location
  deityNames?: string[];         // Names of deities in photos
  
  // Engagement
  viewCount: number;
  downloadCount: number;
  shareCount: number;
  likeCount: number;
  
  // Visibility
  isPublished: boolean;
  isFeatured: boolean;
  
  // SEO
  slug: string;
  tags?: string[];
  
  // Upload Information
  uploadedBy: mongoose.Types.ObjectId;
  totalImages: number;
  totalSize: number;             // Total size of all images in bytes
  
  // Background Music (optional - for gallery view)
  backgroundMusic?: {
    url: string;
    title: string;
    duration?: number;
  };
  
  // Timestamps
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  publish(): Promise<void>;
  unpublish(): Promise<void>;
  archive(): Promise<void>;
  incrementViewCount(): Promise<void>;
  incrementDownloadCount(): Promise<void>;
  incrementShareCount(): Promise<void>;
  addImage(imageData: Partial<DarshanImage>): Promise<void>;
  removeImage(imageUrl: string): Promise<void>;
  reorderImages(imageUrls: string[]): Promise<void>;
}

// Darshan Schema
const darshanSchema = new Schema<IDarshan>(
  {
    // Basic Information
    title: {
      type: String,
      required: [true, 'Title is required'],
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
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    
    descriptionHindi: {
      type: String,
      trim: true,
      maxlength: [1000, 'Hindi description cannot exceed 1000 characters']
    },
    
    // Darshan Details
    darshanDate: {
      type: Date,
      required: [true, 'Darshan date is required'],
      index: true
    },
    
    darshanType: {
      type: String,
      enum: Object.values(DarshanType),
      required: [true, 'Darshan type is required'],
      index: true
    },
    
    status: {
      type: String,
      enum: Object.values(DarshanStatus),
      default: DarshanStatus.DRAFT,
      index: true
    },
    
    // Images
    images: [{
      url: {
        type: String,
        required: true,
        trim: true
      },
      thumbnailUrl: {
        type: String,
        trim: true
      },
      caption: {
        type: String,
        trim: true
      },
      captionHindi: {
        type: String,
        trim: true
      },
      order: {
        type: Number,
        required: true,
        default: 0
      },
      width: {
        type: Number,
        min: 0
      },
      height: {
        type: Number,
        min: 0
      },
      fileSize: {
        type: Number,
        min: 0
      },
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }],
    
    coverImage: {
      type: String,
      trim: true
    },
    
    // Timing
    darshanTime: {
      type: Date
    },
    
    // Festival Association
    festival: {
      type: Schema.Types.ObjectId,
      ref: 'Festival'
    },
    
    festivalName: {
      type: String,
      trim: true
    },
    
    // Metadata
    location: {
      type: String,
      trim: true,
      default: 'ISKCON Bhopal'
    },
    
    deityNames: [{
      type: String,
      trim: true
    }],
    
    // Engagement
    viewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    downloadCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    shareCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    likeCount: {
      type: Number,
      default: 0,
      min: 0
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
    
    // SEO
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true
    },
    
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    
    // Upload Information
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    },
    
    totalImages: {
      type: Number,
      default: 0,
      min: 0
    },
    
    totalSize: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Background Music
    backgroundMusic: {
      url: { type: String, trim: true },
      title: { type: String, trim: true },
      duration: { type: Number, min: 0 }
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

darshanSchema.index({ darshanDate: -1, darshanType: 1 });
darshanSchema.index({ darshanDate: -1, status: 1 });
darshanSchema.index({ status: 1, isPublished: 1 });
darshanSchema.index({ darshanType: 1, isPublished: 1 });
darshanSchema.index({ slug: 1 });
darshanSchema.index({ tags: 1 });
darshanSchema.index({ 'images.uploadedAt': -1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate slug from title and date
darshanSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isModified('darshanDate') || this.isNew) {
    const titleSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    const dateStr = new Date(this.darshanDate).toISOString().split('T')[0];
    this.slug = `${dateStr}-${titleSlug}`;
  }
  next();
});

// Update totalImages and totalSize
darshanSchema.pre('save', function(next) {
  this.totalImages = this.images.length;
  this.totalSize = this.images.reduce((sum, img) => sum + (img.fileSize || 0), 0);
  next();
});

// Set coverImage to first image if not set
darshanSchema.pre('save', function(next) {
  if (!this.coverImage && this.images.length > 0) {
    this.coverImage = this.images[0].url;
  }
  next();
});

// Auto-generate default title based on type and date
darshanSchema.pre('save', function(next) {
  if (this.isNew && !this.title) {
    const typeNames: { [key: string]: string } = {
      [DarshanType.MANGALA_ARATI]: 'Mangala Arati Darshan',
      [DarshanType.SRINGAR_ARATI]: 'Sringar Arati Darshan',
      [DarshanType.RAJ_BHOG_ARATI]: 'Raj Bhog Arati Darshan',
      [DarshanType.UTHAPAN_ARATI]: 'Uthapan Arati Darshan',
      [DarshanType.GAUR_ARATI]: 'Gaur Arati Darshan',
      [DarshanType.SHAYAN_ARATI]: 'Shayan Arati Darshan',
      [DarshanType.FESTIVAL_DARSHAN]: 'Festival Darshan',
      [DarshanType.SPECIAL_DARSHAN]: 'Special Darshan'
    };
    
    const typeName = typeNames[this.darshanType] || 'Darshan';
    const dateStr = new Date(this.darshanDate).toLocaleDateString('en-IN');
    this.title = `${typeName} - ${dateStr}`;
  }
  next();
});


// ==================== INSTANCE METHODS ====================

// Publish darshan
darshanSchema.methods.publish = async function(): Promise<void> {
  this.status = DarshanStatus.PUBLISHED;
  this.isPublished = true;
  this.publishedAt = new Date();
  await this.save();
};

// Unpublish darshan
darshanSchema.methods.unpublish = async function(): Promise<void> {
  this.status = DarshanStatus.DRAFT;
  this.isPublished = false;
  await this.save();
};
7
// Archive darshan
darshanSchema.methods.archive = async function(): Promise<void> {
  this.status = DarshanStatus.ARCHIVED;
  this.isPublished = false;
  await this.save();
};

// Increment view count
darshanSchema.methods.incrementViewCount = async function(): Promise<void> {
  this.viewCount += 1;
  await this.save();
};

// Increment download count
darshanSchema.methods.incrementDownloadCount = async function(): Promise<void> {
  this.downloadCount += 1;
  await this.save();
};

// Increment share count
darshanSchema.methods.incrementShareCount = async function(): Promise<void> {
  this.shareCount += 1;
  await this.save();
};

// Add image to darshan
darshanSchema.methods.addImage = async function(
  imageData: Partial<DarshanImage>
): Promise<void> {
  const newImage: DarshanImage = {
    url: imageData.url!,
    thumbnailUrl: imageData.thumbnailUrl,
    caption: imageData.caption,
    captionHindi: imageData.captionHindi,
    order: this.images.length,
    width: imageData.width,
    height: imageData.height,
    fileSize: imageData.fileSize,
    uploadedAt: new Date()
  };
  
  this.images.push(newImage);
  await this.save();
};

// Remove image from darshan
darshanSchema.methods.removeImage = async function(imageUrl: string): Promise<void> {
  this.images = this.images.filter((img: any) => img.url !== imageUrl);
  
  // Reorder remaining images
  this.images.forEach((img: any, index: number) => {
    img.order = index;
  });
  
  await this.save();
};

// Reorder images
darshanSchema.methods.reorderImages = async function(imageUrls: string[]): Promise<void> {
  const imageMap = new Map(this.images.map((img: any) => [img.url, img]));
  
  this.images = imageUrls
    .map(url => imageMap.get(url))
    .filter(Boolean)
    .map((img, index) => {
      (img as any).order = index;
      return img!;
    });
  
  await this.save();
};


// ==================== STATIC METHODS ====================

// Get today's darshan
darshanSchema.statics.getTodaysDarshan = function(): Promise<IDarshan[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return this.find({
    darshanDate: { $gte: today, $lt: tomorrow },
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanType: 1 })
    .populate('uploadedBy', 'name email');
};

// Get darshan by date
darshanSchema.statics.getByDate = function(date: Date): Promise<IDarshan[]> {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  return this.find({
    darshanDate: { $gte: startOfDay, $lte: endOfDay },
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanType: 1 });
};

// Get darshan by type
darshanSchema.statics.getByType = function(
  type: DarshanType,
  limit?: number
): Promise<IDarshan[]> {
  const query = this.find({
    darshanType: type,
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanDate: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};



// Get recent darshan
darshanSchema.statics.getRecent = function(limit: number = 10): Promise<IDarshan[]> {
  return this.find({
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanDate: -1, darshanTime: -1 })
    .limit(limit)
    .populate('uploadedBy', 'name');
};

// Get featured darshan
darshanSchema.statics.getFeatured = function(limit: number = 5): Promise<IDarshan[]> {
  return this.find({
    isFeatured: true,
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanDate: -1 })
    .limit(limit);
};

// Get darshan by slug
darshanSchema.statics.getBySlug = function(slug: string): Promise<IDarshan | null> {
  return this.findOne({ 
    slug, 
    status: DarshanStatus.PUBLISHED,
    isPublished: true 
  })
    .populate('uploadedBy', 'name email')
    .populate('festival', 'name festivalDate');
};

// Get darshan date range
darshanSchema.statics.getDateRange = function(
  startDate: Date,
  endDate: Date
): Promise<IDarshan[]> {
  return this.find({
    darshanDate: { $gte: startDate, $lte: endDate },
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanDate: -1 });
};

// Get festival darshan
darshanSchema.statics.getFestivalDarshan = function(
  festivalId: mongoose.Types.ObjectId
): Promise<IDarshan[]> {
  return this.find({
    festival: festivalId,
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanDate: -1 });
};

// Search darshan
darshanSchema.statics.search = function(
  query: string,
  limit?: number
): Promise<IDarshan[]> {
  const searchQuery = this.find({
    $or: [
      { title: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } }
    ],
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ darshanDate: -1 });
  
  if (limit) searchQuery.limit(limit);
  
  return searchQuery;
};

// Get darshan statistics
darshanSchema.statics.getStats = async function(): Promise<any> {
  const stats = await this.aggregate([
    { $match: { status: DarshanStatus.PUBLISHED } },
    {
      $group: {
        _id: '$darshanType',
        count: { $sum: 1 },
        totalImages: { $sum: '$totalImages' },
        totalSize: { $sum: '$totalSize' },
        totalViews: { $sum: '$viewCount' },
        totalDownloads: { $sum: '$downloadCount' },
        totalShares: { $sum: '$shareCount' }
      }
    }
  ]);
  
  const overall = await this.aggregate([
    { $match: { status: DarshanStatus.PUBLISHED } },
    {
      $group: {
        _id: null,
        totalDarshan: { $sum: 1 },
        totalImages: { $sum: '$totalImages' },
        totalSize: { $sum: '$totalSize' },
        totalViews: { $sum: '$viewCount' },
        totalDownloads: { $sum: '$downloadCount' },
        totalShares: { $sum: '$shareCount' }
      }
    }
  ]);
  
  return {
    byType: stats,
    overall: overall[0] || {
      totalDarshan: 0,
      totalImages: 0,
      totalSize: 0,
      totalViews: 0,
      totalDownloads: 0,
      totalShares: 0
    }
  };
};

// Get most viewed darshan
darshanSchema.statics.getMostViewed = function(limit: number = 10): Promise<IDarshan[]> {
  return this.find({
    status: DarshanStatus.PUBLISHED,
    isPublished: true
  })
    .sort({ viewCount: -1 })
    .limit(limit);
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for total engagement
darshanSchema.virtual('totalEngagement').get(function() {
  return this.viewCount + this.downloadCount + this.shareCount + this.likeCount;
});

// Virtual for formatted size
darshanSchema.virtual('formattedSize').get(function() {
  const sizeInMB = this.totalSize / (1024 * 1024);
  return sizeInMB < 1 
    ? `${(this.totalSize / 1024).toFixed(2)} KB`
    : `${sizeInMB.toFixed(2)} MB`;
});

// Virtual for darshan type display name
darshanSchema.virtual('darshanTypeName').get(function() {
  const typeNames: { [key: string]: string } = {
    [DarshanType.MANGALA_ARATI]: 'Mangala Arati',
    [DarshanType.SRINGAR_ARATI]: 'Sringar Arati',
    [DarshanType.RAJ_BHOG_ARATI]: 'Raj Bhog Arati',
    [DarshanType.UTHAPAN_ARATI]: 'Uthapan Arati',
    [DarshanType.GAUR_ARATI]: 'Gaur Arati',
    [DarshanType.SHAYAN_ARATI]: 'Shayan Arati',
    [DarshanType.FESTIVAL_DARSHAN]: 'Festival Darshan',
    [DarshanType.SPECIAL_DARSHAN]: 'Special Darshan'
  };
  
  return typeNames[this.darshanType] || 'Darshan';
});

// ==================== EXPORT MODEL ====================

interface IDarshanModel extends Model<IDarshan> {
  getTodaysDarshan(): Promise<IDarshan[]>;
  getByDate(date: Date): Promise<IDarshan[]>;
  getByType(type: DarshanType, limit?: number): Promise<IDarshan[]>;
  getRecent(limit?: number): Promise<IDarshan[]>;
  getFeatured(limit?: number): Promise<IDarshan[]>;
  getBySlug(slug: string): Promise<IDarshan | null>;
  getDateRange(startDate: Date, endDate: Date): Promise<IDarshan[]>;
  getFestivalDarshan(festivalId: mongoose.Types.ObjectId): Promise<IDarshan[]>;
  search(query: string, limit?: number): Promise<IDarshan[]>;
  getStats(): Promise<any>;
  getMostViewed(limit?: number): Promise<IDarshan[]>;
}

const Darshan = mongoose.model<IDarshan, IDarshanModel>('Darshan', darshanSchema);

export default Darshan;

/**
 * USAGE EXAMPLES:
 * 
 * // Create darshan
 * const darshan = await Darshan.create({
 *   title: 'Mangala Arati Darshan',
 *   darshanDate: new Date(),
 *   darshanType: DarshanType.MANGALA_ARATI,
 *   images: [
 *     { url: 'https://...', order: 0 },
 *     { url: 'https://...', order: 1 }
 *   ],
 *   uploadedBy: adminId
 * });
 * 
 * // Publish darshan
 * await darshan.publish();
 * 
 * // Get today's darshan
 * const todaysDarshan = await Darshan.getTodaysDarshan();
 * 
 * // Get darshan by date
 * const datedarshan = await Darshan.getByDate(new Date('2025-08-15'));
 * 
 * // Add image
 * await darshan.addImage({
 *   url: 'https://...',
 *   caption: 'Lord Krishna',
 *   fileSize: 1024000
 * });
 * 
 * // Increment view count
 * await darshan.incrementViewCount();
 * 
 * // Get statistics
 * const stats = await Darshan.getStats();
 * 
 * // Search darshan
 * const results = await Darshan.search('krishna', 10);
 */