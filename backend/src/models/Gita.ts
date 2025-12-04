import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Gita Model for ISKCON Bhopal App
 * Complete Bhagavad Gita with all 700 verses
 * 
 * Features:
 * - All 18 chapters with verses
 * - Sanskrit text with transliteration
 * - Word-by-word translation
 * - Translation in English & Hindi
 * - Purport (detailed explanation)
 * - Audio recitation by Savyasachi Prabhu
 * - Bookmarking & favorites
 * - Reading progress tracking
 */

// Chapter Information Interface
export interface ChapterInfo {
  chapterNumber: number;
  chapterName: string;
  chapterNameSanskrit: string;
  chapterNameHindi: string;
  chapterSummary: string;
  chapterSummaryHindi: string;
  totalVerses: number;
  themeColor?: string;
  iconUrl?: string;
}

// Word Translation Interface
export interface WordTranslation {
  sanskrit: string;
  transliteration: string;
  meaning: string;
  meaningHindi?: string;
}

// Audio Information Interface
export interface AudioInfo {
  url: string;
  speaker: string;
  duration?: number;
  fileSize?: number;
  format?: string;
}

// Verse Interface
export interface IVerse extends Document {
  // Identification
  chapterNumber: number;
  verseNumber: number;
  verseId: string;                    // Format: "BG_1.1", "BG_2.47"
  
  // Sanskrit Text
  verseSanskrit: string;              // Devanagari script
  verseTransliteration: string;       // Romanized Sanskrit
  
  // Word-by-Word Translation
  wordByWord: WordTranslation[];
  
  // Translation
  translationEnglish: string;
  translationHindi: string;
  
  // Purport (Detailed Explanation)
  purportEnglish: string;
  purportHindi?: string;
  
  // Audio
  audioRecitation?: AudioInfo;
  
  // Chapter Context
  chapterInfo: ChapterInfo;
  
  // Metadata
  tags?: string[];
  themes?: string[];                  // e.g., 'karma', 'bhakti', 'dharma'
  
  // Engagement
  viewCount: number;
  favoriteCount: number;
  shareCount: number;
  
  // Navigation
  previousVerseId?: string;
  nextVerseId?: string;
  
  // SEO & Search
  slug: string;                       // URL-friendly: "bhagavad-gita-1-1"
  searchableText: string;             // Combined text for full-text search
  
  // Visibility
  isPublished: boolean;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  getFullVerse(): string;
  incrementViewCount(): Promise<void>;
  incrementFavoriteCount(): Promise<void>;
  incrementShareCount(): Promise<void>;
  getPreviousVerse(): Promise<IVerse | null>;
  getNextVerse(): Promise<IVerse | null>;
}

// Verse Schema
const verseSchema = new Schema<IVerse>(
  {
    // Identification
    chapterNumber: {
      type: Number,
      required: [true, 'Chapter number is required'],
      min: 1,
      max: 18,
      index: true
    },
    
    verseNumber: {
      type: Number,
      required: [true, 'Verse number is required'],
      min: 1,
      index: true
    },
    
    verseId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true
    },
    
    // Sanskrit Text
    verseSanskrit: {
      type: String,
      required: [true, 'Sanskrit verse is required'],
      trim: true
    },
    
    verseTransliteration: {
      type: String,
      required: [true, 'Transliteration is required'],
      trim: true
    },
    
    // Word-by-Word Translation
    wordByWord: [{
      sanskrit: {
        type: String,
        required: true,
        trim: true
      },
      transliteration: {
        type: String,
        required: true,
        trim: true
      },
      meaning: {
        type: String,
        required: true,
        trim: true
      },
      meaningHindi: {
        type: String,
        trim: true
      }
    }],
    
    // Translation
    translationEnglish: {
      type: String,
      required: [true, 'English translation is required'],
      trim: true
    },
    
    translationHindi: {
      type: String,
      required: [true, 'Hindi translation is required'],
      trim: true
    },
    
    // Purport
    purportEnglish: {
      type: String,
      required: [true, 'English purport is required'],
      trim: true
    },
    
    purportHindi: {
      type: String,
      trim: true
    },
    
    // Audio
    audioRecitation: {
      url: {
        type: String,
        trim: true
      },
      speaker: {
        type: String,
        default: 'Savyasachi Prabhu',
        trim: true
      },
      duration: {
        type: Number,
        min: 0
      },
      fileSize: {
        type: Number,
        min: 0
      },
      format: {
        type: String,
        enum: ['mp3', 'wav', 'aac'],
        default: 'mp3'
      }
    },
    
    // Chapter Context
    chapterInfo: {
      chapterNumber: {
        type: Number,
        required: true,
        min: 1,
        max: 18
      },
      chapterName: {
        type: String,
        required: true,
        trim: true
      },
      chapterNameSanskrit: {
        type: String,
        required: true,
        trim: true
      },
      chapterNameHindi: {
        type: String,
        required: true,
        trim: true
      },
      chapterSummary: {
        type: String,
        trim: true
      },
      chapterSummaryHindi: {
        type: String,
        trim: true
      },
      totalVerses: {
        type: Number,
        required: true,
        min: 1
      },
      themeColor: {
        type: String,
        trim: true
      },
      iconUrl: {
        type: String,
        trim: true
      }
    },
    
    // Metadata
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    
    themes: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    
    // Engagement
    viewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    favoriteCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    shareCount: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Navigation
    previousVerseId: {
      type: String,
      trim: true
    },
    
    nextVerseId: {
      type: String,
      trim: true
    },
    
    // SEO & Search
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    
    searchableText: {
      type: String,
      trim: true,
      index: 'text'
    },
    
    // Visibility
    isPublished: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: function(doc, ret) {
        delete ret.__v;
        delete ret.searchableText;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// ==================== INDEXES ====================

verseSchema.index({ chapterNumber: 1, verseNumber: 1 });
verseSchema.index({ verseId: 1 });
verseSchema.index({ slug: 1 });
verseSchema.index({ searchableText: 'text' });
verseSchema.index({ tags: 1 });
verseSchema.index({ themes: 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate verseId if not exists
verseSchema.pre('save', function(next) {
  if (!this.verseId) {
    this.verseId = `BG_${this.chapterNumber}.${this.verseNumber}`;
  }
  next();
});

// Generate slug
verseSchema.pre('save', function(next) {
  if (!this.slug || this.isModified('chapterNumber') || this.isModified('verseNumber')) {
    this.slug = `bhagavad-gita-${this.chapterNumber}-${this.verseNumber}`;
  }
  next();
});

// Generate searchable text for full-text search
verseSchema.pre('save', function(next) {
  this.searchableText = [
    this.verseSanskrit,
    this.verseTransliteration,
    this.translationEnglish,
    this.translationHindi,
    this.purportEnglish,
    this.purportHindi || '',
    this.wordByWord.map(w => `${w.sanskrit} ${w.meaning}`).join(' ')
  ].join(' ');
  next();
});

// Set navigation links (previous and next verses)
verseSchema.pre('save', async function(next) {
  // Previous verse
  if (this.verseNumber > 1) {
    this.previousVerseId = `BG_${this.chapterNumber}.${this.verseNumber - 1}`;
  } else if (this.chapterNumber > 1) {
    // Get last verse of previous chapter
    const prevChapter = await mongoose.model('Verse').findOne({
      chapterNumber: this.chapterNumber - 1
    }).sort({ verseNumber: -1 });
    
    if (prevChapter) {
      this.previousVerseId = prevChapter.verseId;
    }
  }
  
  // Next verse (will be updated when next verse is created)
  const nextVerse = await mongoose.model('Verse').findOne({
    chapterNumber: this.chapterNumber,
    verseNumber: this.verseNumber + 1
  });
  
  if (nextVerse) {
    this.nextVerseId = nextVerse.verseId;
  } else {
    // Check first verse of next chapter
    const nextChapterFirstVerse = await mongoose.model('Verse').findOne({
      chapterNumber: this.chapterNumber + 1,
      verseNumber: 1
    });
    
    if (nextChapterFirstVerse) {
      this.nextVerseId = nextChapterFirstVerse.verseId;
    }
  }
  
  next();
});

// ==================== INSTANCE METHODS ====================

// Get full verse with all details
verseSchema.methods.getFullVerse = function(): string {
  return `Chapter ${this.chapterNumber}, Verse ${this.verseNumber}:\n\n${this.verseSanskrit}\n\n${this.verseTransliteration}\n\nTranslation:\n${this.translationEnglish}`;
};

// Increment view count
verseSchema.methods.incrementViewCount = async function(): Promise<void> {
  this.viewCount += 1;
  await this.save();
};

// Increment favorite count
verseSchema.methods.incrementFavoriteCount = async function(): Promise<void> {
  this.favoriteCount += 1;
  await this.save();
};

// Increment share count
verseSchema.methods.incrementShareCount = async function(): Promise<void> {
  this.shareCount += 1;
  await this.save();
};

// Get previous verse
verseSchema.methods.getPreviousVerse = async function(): Promise<IVerse | null> {
  if (!this.previousVerseId) return null;
  return await mongoose.model('Verse').findOne({ verseId: this.previousVerseId });
};

// Get next verse
verseSchema.methods.getNextVerse = async function(): Promise<IVerse | null> {
  if (!this.nextVerseId) return null;
  return await mongoose.model('Verse').findOne({ verseId: this.nextVerseId });
};

// ==================== STATIC METHODS ====================

// Get all chapters summary
verseSchema.statics.getAllChapters = async function(): Promise<ChapterInfo[]> {
  const chapters = await this.aggregate([
    { $match: { isPublished: true } },
    { $sort: { chapterNumber: 1, verseNumber: 1 } },
    {
      $group: {
        _id: '$chapterNumber',
        chapterInfo: { $first: '$chapterInfo' },
        totalVerses: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        chapterNumber: '$_id',
        chapterName: '$chapterInfo.chapterName',
        chapterNameSanskrit: '$chapterInfo.chapterNameSanskrit',
        chapterNameHindi: '$chapterInfo.chapterNameHindi',
        chapterSummary: '$chapterInfo.chapterSummary',
        chapterSummaryHindi: '$chapterInfo.chapterSummaryHindi',
        totalVerses: 1,
        themeColor: '$chapterInfo.themeColor',
        iconUrl: '$chapterInfo.iconUrl'
      }
    }
  ]);
  
  return chapters;
};

// Get chapter verses
verseSchema.statics.getChapterVerses = function(
  chapterNumber: number
): Promise<IVerse[]> {
  return this.find({ 
    chapterNumber, 
    isPublished: true 
  })
    .sort({ verseNumber: 1 });
};

// Get verse by chapter and verse number
verseSchema.statics.getVerse = function(
  chapterNumber: number,
  verseNumber: number
): Promise<IVerse | null> {
  return this.findOne({ 
    chapterNumber, 
    verseNumber,
    isPublished: true 
  });
};

// Get verse by ID
verseSchema.statics.getByVerseId = function(
  verseId: string
): Promise<IVerse | null> {
  return this.findOne({ 
    verseId: verseId.toUpperCase(),
    isPublished: true 
  });
};

// Get verse by slug
verseSchema.statics.getBySlug = function(
  slug: string
): Promise<IVerse | null> {
  return this.findOne({ 
    slug,
    isPublished: true 
  });
};

// Get random verse (verse of the day)
verseSchema.statics.getRandomVerse = async function(): Promise<IVerse | null> {
  const count = await this.countDocuments({ isPublished: true });
  if (count === 0) return null;
  
  const random = Math.floor(Math.random() * count);
  const verses = await this.find({ isPublished: true })
    .skip(random)
    .limit(1);
  
  return verses[0] || null;
};

// Get verse of the day (deterministic based on date)
verseSchema.statics.getVerseOfTheDay = async function(
  date: Date = new Date()
): Promise<IVerse | null> {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  
  const count = await this.countDocuments({ isPublished: true });
  if (count === 0) return null;
  
  const index = dayOfYear % count;
  const verses = await this.find({ isPublished: true })
    .sort({ chapterNumber: 1, verseNumber: 1 })
    .skip(index)
    .limit(1);
  
  return verses[0] || null;
};

// Search verses
verseSchema.statics.searchVerses = function(
  query: string,
  limit: number = 20
): Promise<IVerse[]> {
  return this.find(
    { 
      $text: { $search: query },
      isPublished: true 
    },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit);
};

// Get verses by theme
verseSchema.statics.getByTheme = function(
  theme: string,
  limit?: number
): Promise<IVerse[]> {
  const query = this.find({
    themes: theme.toLowerCase(),
    isPublished: true
  })
    .sort({ chapterNumber: 1, verseNumber: 1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get popular verses (most viewed)
verseSchema.statics.getPopular = function(
  limit: number = 10
): Promise<IVerse[]> {
  return this.find({ isPublished: true })
    .sort({ viewCount: -1 })
    .limit(limit);
};

// Get most favorited verses
verseSchema.statics.getMostFavorited = function(
  limit: number = 10
): Promise<IVerse[]> {
  return this.find({ isPublished: true })
    .sort({ favoriteCount: -1 })
    .limit(limit);
};

// Get Gita statistics
verseSchema.statics.getStats = async function(): Promise<any> {
  const stats = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: null,
        totalVerses: { $sum: 1 },
        totalChapters: { $addToSet: '$chapterNumber' },
        totalViews: { $sum: '$viewCount' },
        totalFavorites: { $sum: '$favoriteCount' },
        totalShares: { $sum: '$shareCount' },
        avgViewsPerVerse: { $avg: '$viewCount' }
      }
    },
    {
      $project: {
        _id: 0,
        totalVerses: 1,
        totalChapters: { $size: '$totalChapters' },
        totalViews: 1,
        totalFavorites: 1,
        totalShares: 1,
        avgViewsPerVerse: { $round: ['$avgViewsPerVerse', 2] }
      }
    }
  ]);
  
  return stats[0] || {
    totalVerses: 0,
    totalChapters: 0,
    totalViews: 0,
    totalFavorites: 0,
    totalShares: 0,
    avgViewsPerVerse: 0
  };
};

// Get chapter statistics
verseSchema.statics.getChapterStats = async function(
  chapterNumber: number
): Promise<any> {
  const stats = await this.aggregate([
    { $match: { chapterNumber, isPublished: true } },
    {
      $group: {
        _id: null,
        totalVerses: { $sum: 1 },
        totalViews: { $sum: '$viewCount' },
        totalFavorites: { $sum: '$favoriteCount' },
        mostViewed: { $max: '$viewCount' },
        avgViews: { $avg: '$viewCount' }
      }
    }
  ]);
  
  return stats[0] || {
    totalVerses: 0,
    totalViews: 0,
    totalFavorites: 0,
    mostViewed: 0,
    avgViews: 0
  };
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for display name
verseSchema.virtual('displayName').get(function() {
  return `${this.chapterInfo.chapterName} - Verse ${this.verseNumber}`;
});

// Virtual for short reference
verseSchema.virtual('reference').get(function() {
  return `BG ${this.chapterNumber}.${this.verseNumber}`;
});

// Virtual for has audio
verseSchema.virtual('hasAudio').get(function() {
  return Boolean(this.audioRecitation?.url);
});

// ==================== EXPORT MODEL ====================

interface IVerseModel extends Model<IVerse> {
  getAllChapters(): Promise<ChapterInfo[]>;
  getChapterVerses(chapterNumber: number): Promise<IVerse[]>;
  getVerse(chapterNumber: number, verseNumber: number): Promise<IVerse | null>;
  getByVerseId(verseId: string): Promise<IVerse | null>;
  getBySlug(slug: string): Promise<IVerse | null>;
  getRandomVerse(): Promise<IVerse | null>;
  getVerseOfTheDay(date?: Date): Promise<IVerse | null>;
  searchVerses(query: string, limit?: number): Promise<IVerse[]>;
  getByTheme(theme: string, limit?: number): Promise<IVerse[]>;
  getPopular(limit?: number): Promise<IVerse[]>;
  getMostFavorited(limit?: number): Promise<IVerse[]>;
  getStats(): Promise<any>;
  getChapterStats(chapterNumber: number): Promise<any>;
}

const Verse = mongoose.model<IVerse, IVerseModel>('Verse', verseSchema);

export default Verse;

/**
 * USAGE EXAMPLES:
 * 
 * // Get all chapters
 * const chapters = await Verse.getAllChapters();
 * 
 * // Get chapter 2 verses
 * const chapter2 = await Verse.getChapterVerses(2);
 * 
 * // Get specific verse
 * const verse = await Verse.getVerse(2, 47);
 * // या निषा सर्वभूतानां तस्यां जागर्ति संयमी।
 * // यस्यां जाग्रति भूतानि सा निषा पश्यतो मुनेः॥
 * 
 * // Get verse of the day
 * const todaysVerse = await Verse.getVerseOfTheDay();
 * 
 * // Search verses
 * const results = await Verse.searchVerses('karma yoga');
 * 
 * // Get verses by theme
 * const karmaVerses = await Verse.getByTheme('karma', 10);
 * 
 * // Track engagement
 * await verse.incrementViewCount();
 * await verse.incrementFavoriteCount();
 * 
 * // Navigate
 * const nextVerse = await verse.getNextVerse();
 * const prevVerse = await verse.getPreviousVerse();
 * 
 * // Get statistics
 * const stats = await Verse.getStats();
 */