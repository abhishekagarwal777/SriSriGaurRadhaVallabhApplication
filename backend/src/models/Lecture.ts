import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Lecture Model for ISKCON Bhopal App
 * Manages daily YouTube lectures from ISKCON Bhopal channel
 * 
 * Features:
 * - YouTube video integration
 * - Auto-fetch video details from YouTube API
 * - Speaker/lecturer information
 * - Topic categorization
 * - Playlist management
 * - View tracking
 * - Search and filtering
 */

// Lecture Type Enum
export enum LectureType {
  BHAGAVATAM = 'bhagavatam',               // Srimad Bhagavatam class
  BHAGAVAD_GITA = 'bhagavad_gita',         // Bhagavad Gita class
  CAITANYA_CARITAMRITA = 'caitanya_caritamrita', // CC class
  NECTAR_OF_DEVOTION = 'nectar_of_devotion',     // NOD class
  NECTAR_OF_INSTRUCTION = 'nectar_of_instruction', // NOI class
  FESTIVAL = 'festival',                   // Festival lectures
  GUEST_LECTURE = 'guest_lecture',         // Special guest speakers
  SEMINAR = 'seminar',                     // Seminars and workshops
  KIRTAN = 'kirtan',                       // Recorded kirtans
  YOUTH_PROGRAM = 'youth_program',         // Youth program recordings
  SUNDAY_FEAST = 'sunday_feast',           // Sunday feast lectures
  OTHER = 'other'                          // Other lectures
}

// Lecture Status Enum
export enum LectureStatus {
  DRAFT = 'draft',               // Not yet published
  PUBLISHED = 'published',       // Published and visible
  UNLISTED = 'unlisted',         // Unlisted but accessible via link
  PRIVATE = 'private',           // Private, not accessible
  ARCHIVED = 'archived'          // Archived, not shown in main feed
}

// Speaker Information Interface
export interface SpeakerInfo {
  name: string;
  nameHindi?: string;
  title?: string;                // e.g., "H.G.", "H.H.", "Prabhu"
  bio?: string;
  photo?: string;
  specialization?: string[];     // e.g., ["Bhagavatam", "Bhakti Yoga"]
}

// YouTube Video Details Interface
export interface YouTubeDetails {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
  thumbnailUrl: string;
  thumbnailHqUrl?: string;
  thumbnailMaxresUrl?: string;
  duration: number;              // Duration in seconds
  publishedAt: Date;
  channelId?: string;
  channelTitle?: string;
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  lastSyncedAt?: Date;           // Last time synced with YouTube API
}

// Lecture Interface
export interface ILecture extends Document {
  // Basic Information
  title: string;
  titleHindi?: string;
  description?: string;
  descriptionHindi?: string;
  shortDescription?: string;
  
  // Lecture Details
  lectureType: LectureType;
  status: LectureStatus;
  
  // Speaker
  speaker: SpeakerInfo;
  
  // YouTube Integration
  youtubeDetails: YouTubeDetails;
  
  // Content Details
  topic?: string;
  topicHindi?: string;
  scripture?: string;             // e.g., "Srimad Bhagavatam"
  chapter?: string;               // e.g., "Canto 1, Chapter 1"
  verse?: string;                 // e.g., "Verse 1"
  
  // Date & Time
  lectureDate: Date;
  recordedAt?: Date;
  
  // Categorization
  tags?: string[];
  categories?: string[];
  
  // Playlist/Series
  playlist?: {
    name: string;
    order?: number;
  };
  series?: {
    name: string;
    episode?: number;
    totalEpisodes?: number;
  };
  
  // Related Content
  relatedLectures?: mongoose.Types.ObjectId[];
  relatedVerses?: string[];       // Verse IDs from Gita model
  
  // Features
  isFeatured: boolean;
  isRecommended: boolean;
  isPinned: boolean;
  
  // Engagement
  viewCount: number;
  likeCount: number;
  shareCount: number;
  favoriteCount: number;
  
  // Transcription (optional)
  hasTranscript: boolean;
  transcriptUrl?: string;
  
  // Audio Only (optional)
  audioUrl?: string;
  audioFileSize?: number;
  
  // SEO
  slug: string;
  
  // Visibility
  isPublished: boolean;
  
  // Metadata
  uploadedBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  
  // Timestamps
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  syncWithYouTube(): Promise<void>;
  incrementViewCount(): Promise<void>;
  incrementLikeCount(): Promise<void>;
  incrementShareCount(): Promise<void>;
  incrementFavoriteCount(): Promise<void>;
  getEmbedCode(width?: number, height?: number): string;
}

// Lecture Schema
const lectureSchema = new Schema<ILecture>(
  {
    // Basic Information
    title: {
      type: String,
      required: [true, 'Lecture title is required'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters'],
      index: true
    },
    
    titleHindi: {
      type: String,
      trim: true,
      maxlength: [300, 'Hindi title cannot exceed 300 characters']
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
    
    // Lecture Details
    lectureType: {
      type: String,
      enum: Object.values(LectureType),
      required: [true, 'Lecture type is required'],
      index: true
    },
    
    status: {
      type: String,
      enum: Object.values(LectureStatus),
      default: LectureStatus.PUBLISHED,
      index: true
    },
    
    // Speaker
    speaker: {
      name: {
        type: String,
        required: [true, 'Speaker name is required'],
        trim: true
      },
      nameHindi: {
        type: String,
        trim: true
      },
      title: {
        type: String,
        trim: true
      },
      bio: {
        type: String,
        trim: true
      },
      photo: {
        type: String,
        trim: true
      },
      specialization: [{
        type: String,
        trim: true
      }]
    },
    
    // YouTube Integration
    youtubeDetails: {
      videoId: {
        type: String,
        required: [true, 'YouTube video ID is required'],
        unique: true,
        trim: true,
        index: true
      },
      embedUrl: {
        type: String,
        required: true,
        trim: true
      },
      watchUrl: {
        type: String,
        required: true,
        trim: true
      },
      thumbnailUrl: {
        type: String,
        required: true,
        trim: true
      },
      thumbnailHqUrl: {
        type: String,
        trim: true
      },
      thumbnailMaxresUrl: {
        type: String,
        trim: true
      },
      duration: {
        type: Number,
        required: true,
        min: 0
      },
      publishedAt: {
        type: Date,
        required: true
      },
      channelId: {
        type: String,
        trim: true
      },
      channelTitle: {
        type: String,
        trim: true,
        default: 'ISKCON Bhopal'
      },
      viewCount: {
        type: Number,
        default: 0,
        min: 0
      },
      likeCount: {
        type: Number,
        default: 0,
        min: 0
      },
      commentCount: {
        type: Number,
        default: 0,
        min: 0
      },
      lastSyncedAt: {
        type: Date
      }
    },
    
    // Content Details
    topic: {
      type: String,
      trim: true
    },
    
    topicHindi: {
      type: String,
      trim: true
    },
    
    scripture: {
      type: String,
      trim: true
    },
    
    chapter: {
      type: String,
      trim: true
    },
    
    verse: {
      type: String,
      trim: true
    },
    
    // Date & Time
    lectureDate: {
      type: Date,
      required: [true, 'Lecture date is required'],
      index: true
    },
    
    recordedAt: {
      type: Date
    },
    
    // Categorization
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    
    categories: [{
      type: String,
      trim: true
    }],
    
    // Playlist/Series
    playlist: {
      name: {
        type: String,
        trim: true
      },
      order: {
        type: Number,
        min: 1
      }
    },
    
    series: {
      name: {
        type: String,
        trim: true
      },
      episode: {
        type: Number,
        min: 1
      },
      totalEpisodes: {
        type: Number,
        min: 1
      }
    },
    
    // Related Content
    relatedLectures: [{
      type: Schema.Types.ObjectId,
      ref: 'Lecture'
    }],
    
    relatedVerses: [{
      type: String,
      trim: true
    }],
    
    // Features
    isFeatured: {
      type: Boolean,
      default: false
    },
    
    isRecommended: {
      type: Boolean,
      default: false
    },
    
    isPinned: {
      type: Boolean,
      default: false
    },
    
    // Engagement
    viewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    likeCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    shareCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    favoriteCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Transcription
    hasTranscript: {
      type: Boolean,
      default: false
    },
    
    transcriptUrl: {
      type: String,
      trim: true
    },
    
    // Audio Only
    audioUrl: {
      type: String,
      trim: true
    },
    
    audioFileSize: {
      type: Number,
      min: 0
    },
    
    // SEO
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    
    // Visibility
    isPublished: {
      type: Boolean,
      default: true,
      index: true
    },
    
    // Metadata
    uploadedBy: {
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

lectureSchema.index({ title: 'text', description: 'text', topic: 'text' });
lectureSchema.index({ lectureType: 1, isPublished: 1 });
lectureSchema.index({ 'speaker.name': 1 });
lectureSchema.index({ lectureDate: -1 });
lectureSchema.index({ slug: 1 });
lectureSchema.index({ tags: 1 });
lectureSchema.index({ viewCount: -1 });
lectureSchema.index({ 'youtubeDetails.videoId': 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate slug
lectureSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isNew) {
    const baseSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    const dateStr = new Date(this.lectureDate).toISOString().split('T')[0];
    this.slug = `${dateStr}-${baseSlug}`;
  }
  next();
});

// Auto-generate embed and watch URLs from videoId
lectureSchema.pre('save', function(next) {
  if (this.isModified('youtubeDetails.videoId') || this.isNew) {
    const videoId = this.youtubeDetails.videoId;
    this.youtubeDetails.embedUrl = `https://www.youtube.com/embed/${videoId}`;
    this.youtubeDetails.watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    
    if (!this.youtubeDetails.thumbnailUrl) {
      this.youtubeDetails.thumbnailUrl = `https://img.youtube.com/vi/${videoId}/default.jpg`;
      this.youtubeDetails.thumbnailHqUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
      this.youtubeDetails.thumbnailMaxresUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }
  }
  next();
});

// Set publishedAt when status changes to published
lectureSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === LectureStatus.PUBLISHED && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// ==================== INSTANCE METHODS ====================

// Sync with YouTube API (placeholder - implement with actual YouTube API)
lectureSchema.methods.syncWithYouTube = async function(): Promise<void> {
  // TODO: Implement YouTube API integration
  // This would fetch latest view count, like count, etc.
  this.youtubeDetails.lastSyncedAt = new Date();
  await this.save();
};

// Increment view count
lectureSchema.methods.incrementViewCount = async function(): Promise<void> {
  this.viewCount += 1;
  this.youtubeDetails.viewCount = (this.youtubeDetails.viewCount || 0) + 1;
  await this.save();
};

// Increment like count
lectureSchema.methods.incrementLikeCount = async function(): Promise<void> {
  this.likeCount += 1;
  await this.save();
};

// Increment share count
lectureSchema.methods.incrementShareCount = async function(): Promise<void> {
  this.shareCount += 1;
  await this.save();
};

// Increment favorite count
lectureSchema.methods.incrementFavoriteCount = async function(): Promise<void> {
  this.favoriteCount += 1;
  await this.save();
};

// Get embed code
lectureSchema.methods.getEmbedCode = function(
  width: number = 560,
  height: number = 315
): string {
  return `<iframe width="${width}" height="${height}" src="${this.youtubeDetails.embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
};

// ==================== STATIC METHODS ====================

// Get recent lectures
lectureSchema.statics.getRecent = function(limit: number = 20): Promise<ILecture[]> {
  return this.find({
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ lectureDate: -1, createdAt: -1 })
    .limit(limit)
    .populate('uploadedBy', 'name email');
};

// Get lectures by type
lectureSchema.statics.getByType = function(
  type: LectureType,
  limit?: number
): Promise<ILecture[]> {
  const query = this.find({
    lectureType: type,
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ lectureDate: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get lectures by speaker
lectureSchema.statics.getBySpeaker = function(
  speakerName: string,
  limit?: number
): Promise<ILecture[]> {
  const query = this.find({
    'speaker.name': new RegExp(speakerName, 'i'),
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ lectureDate: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get featured lectures
lectureSchema.statics.getFeatured = function(limit: number = 10): Promise<ILecture[]> {
  return this.find({
    isFeatured: true,
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ lectureDate: -1 })
    .limit(limit);
};

// Get pinned lectures
lectureSchema.statics.getPinned = function(): Promise<ILecture[]> {
  return this.find({
    isPinned: true,
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ lectureDate: -1 });
};

// Get lectures by playlist
lectureSchema.statics.getByPlaylist = function(
  playlistName: string
): Promise<ILecture[]> {
  return this.find({
    'playlist.name': playlistName,
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ 'playlist.order': 1, lectureDate: -1 });
};

// Get lectures by series
lectureSchema.statics.getBySeries = function(
  seriesName: string
): Promise<ILecture[]> {
  return this.find({
    'series.name': seriesName,
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ 'series.episode': 1 });
};

// Get lecture by slug
lectureSchema.statics.getBySlug = function(slug: string): Promise<ILecture | null> {
  return this.findOne({ 
    slug,
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .populate('relatedLectures', 'title slug thumbnailUrl speaker lectureDate')
    .populate('uploadedBy', 'name email');
};

// Get lecture by YouTube video ID
lectureSchema.statics.getByVideoId = function(
  videoId: string
): Promise<ILecture | null> {
  return this.findOne({ 
    'youtubeDetails.videoId': videoId,
    isPublished: true
  });
};

// Search lectures
lectureSchema.statics.search = function(
  query: string,
  limit: number = 20
): Promise<ILecture[]> {
  return this.find(
    {
      $text: { $search: query },
      isPublished: true,
      status: LectureStatus.PUBLISHED
    },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit);
};

// Get popular lectures
lectureSchema.statics.getPopular = function(limit: number = 10): Promise<ILecture[]> {
  return this.find({
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ viewCount: -1, 'youtubeDetails.viewCount': -1 })
    .limit(limit);
};

// Get today's lectures
lectureSchema.statics.getTodaysLectures = function(): Promise<ILecture[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return this.find({
    lectureDate: { $gte: today, $lt: tomorrow },
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ lectureDate: -1 });
};

// Get lectures by date range
lectureSchema.statics.getByDateRange = function(
  startDate: Date,
  endDate: Date
): Promise<ILecture[]> {
  return this.find({
    lectureDate: { $gte: startDate, $lte: endDate },
    isPublished: true,
    status: LectureStatus.PUBLISHED
  })
    .sort({ lectureDate: -1 });
};

// Get lecture statistics
lectureSchema.statics.getStats = async function(): Promise<any> {
  const stats = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: '$lectureType',
        count: { $sum: 1 },
        totalViews: { $sum: '$viewCount' },
        avgDuration: { $avg: '$youtubeDetails.duration' }
      }
    }
  ]);
  
  const overall = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: null,
        totalLectures: { $sum: 1 },
        totalViews: { $sum: '$viewCount' },
        totalShares: { $sum: '$shareCount' },
        avgViews: { $avg: '$viewCount' },
        totalDuration: { $sum: '$youtubeDetails.duration' }
      }
    }
  ]);
  
  return {
    byType: stats,
    overall: overall[0] || {
      totalLectures: 0,
      totalViews: 0,
      totalShares: 0,
      avgViews: 0,
      totalDuration: 0
    }
  };
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for formatted duration
lectureSchema.virtual('formattedDuration').get(function() {
  const seconds = this.youtubeDetails.duration;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
});

// Virtual for speaker display name
lectureSchema.virtual('speakerDisplayName').get(function() {
  const title = this.speaker.title || '';
  return title ? `${title} ${this.speaker.name}` : this.speaker.name;
});

// Virtual for formatted lecture date
lectureSchema.virtual('formattedDate').get(function() {
  return this.lectureDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// ==================== EXPORT MODEL ====================

interface ILectureModel extends Model<ILecture> {
  getRecent(limit?: number): Promise<ILecture[]>;
  getByType(type: LectureType, limit?: number): Promise<ILecture[]>;
  getBySpeaker(speakerName: string, limit?: number): Promise<ILecture[]>;
  getFeatured(limit?: number): Promise<ILecture[]>;
  getPinned(): Promise<ILecture[]>;
  getByPlaylist(playlistName: string): Promise<ILecture[]>;
  getBySeries(seriesName: string): Promise<ILecture[]>;
  getBySlug(slug: string): Promise<ILecture | null>;
  getByVideoId(videoId: string): Promise<ILecture | null>;
  search(query: string, limit?: number): Promise<ILecture[]>;
  getPopular(limit?: number): Promise<ILecture[]>;
  getTodaysLectures(): Promise<ILecture[]>;
  getByDateRange(startDate: Date, endDate: Date): Promise<ILecture[]>;
  getStats(): Promise<any>;
}

const Lecture = mongoose.model<ILecture, ILectureModel>('Lecture', lectureSchema);

export default Lecture;

/**
 * USAGE EXAMPLES:
 * 
 * // Add lecture
 * const lecture = await Lecture.create({
 *   title: 'Bhagavatam Class - Canto 1, Chapter 1, Verse 1',
 *   lectureType: LectureType.BHAGAVATAM,
 *   speaker: {
 *     name: 'Savyasachi Prabhu',
 *     title: 'H.G.'
 *   },
 *   youtubeDetails: {
 *     videoId: 'dQw4w9WgXcQ',
 *     duration: 3600,
 *     publishedAt: new Date()
 *   },
 *   lectureDate: new Date(),
 *   scripture: 'Srimad Bhagavatam',
 *   chapter: 'Canto 1, Chapter 1',
 *   verse: 'Verse 1',
 *   uploadedBy: adminId
 * });
 * 
 * // Get recent lectures
 * const recent = await Lecture.getRecent(20);
 * 
 * // Get Bhagavatam lectures
 * const bhagavatam = await Lecture.getByType(LectureType.BHAGAVATAM, 10);
 * 
 * // Get lectures by speaker
 * const speakerLectures = await Lecture.getBySpeaker('Savyasachi', 15);
 * 
 * // Search lectures
 * const results = await Lecture.search('karma yoga', 10);
 * 
 * // Get lecture by slug
 * const lecture = await Lecture.getBySlug('2025-11-01-bhagavatam-class');
 * 
 * // Track engagement
 * await lecture.incrementViewCount();
 * 
 * // Get embed code
 * const embedCode = lecture.getEmbedCode(640, 360);
 * 
 * // Get statistics
 * const stats = await Lecture.getStats();
 */