import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Book Model for ISKCON Bhopal App
 * Library of books by Srila Prabhupada and Bhakti Vikas Swami Maharaj
 * 
 * Features:
 * - Book catalog with cover images
 * - Author-wise categorization
 * - Book details and descriptions
 * - External purchase/read links
 * - Download options (if available)
 * - Reading lists and recommendations
 */

// Author Enum
export enum BookAuthor {
  SRILA_PRABHUPADA = 'srila_prabhupada',
  BHAKTI_VIKAS_SWAMI = 'bhakti_vikas_swami',
  OTHER = 'other'
}

// Book Category Enum
export enum BookCategory {
  PHILOSOPHY = 'philosophy',
  BIOGRAPHY = 'biography',
  SCRIPTURAL = 'scriptural',
  DEVOTIONAL = 'devotional',
  PRACTICAL = 'practical',
  CHILDRENS = 'childrens',
  YOUTH = 'youth',
  POETRY = 'poetry',
  GENERAL = 'general'
}

// Book Language Enum
export enum BookLanguage {
  ENGLISH = 'english',
  HINDI = 'hindi',
  SANSKRIT = 'sanskrit',
  BILINGUAL = 'bilingual'
}

// Book Format Enum
export enum BookFormat {
  HARDCOVER = 'hardcover',
  PAPERBACK = 'paperback',
  EBOOK = 'ebook',
  AUDIO = 'audio',
  PDF = 'pdf'
}

// Book Status Enum
export enum BookStatus {
  AVAILABLE = 'available',
  OUT_OF_STOCK = 'out_of_stock',
  COMING_SOON = 'coming_soon',
  DISCONTINUED = 'discontinued'
}

// External Links Interface
export interface ExternalLinks {
  purchase?: {
    iskconStore?: string;
    amazon?: string;
    flipkart?: string;
    other?: string;
  };
  read?: {
    vedabase?: string;
    archive?: string;
    other?: string;
  };
  download?: {
    pdf?: string;
    epub?: string;
    mobi?: string;
  };
}

// Book Interface
export interface IBook extends Document {
  // Basic Information
  title: string;
  titleHindi?: string;
  subtitle?: string;
  
  // Author Information
  author: BookAuthor;
  authorName: string;
  authorNameHindi?: string;
  translator?: string;
  
  // Book Details
  isbn?: string;
  publisher?: string;
  publishYear?: number;
  edition?: string;
  pages?: number;
  
  // Description
  description: string;
  descriptionHindi?: string;
  shortDescription?: string;
  
  // Categorization
  category: BookCategory;
  language: BookLanguage;
  formats: BookFormat[];
  
  // Images
  coverImage: string;
  thumbnailImage?: string;
  galleryImages?: string[];
  
  // Availability
  status: BookStatus;
  isAvailableForDownload: boolean;
  isAvailableForPurchase: boolean;
  isAvailableOnline: boolean;
  
  // Pricing (optional)
  price?: {
    amount: number;
    currency: string;
    discountedPrice?: number;
  };
  
  // External Links
  externalLinks: ExternalLinks;
  
  // Content
  tableOfContents?: string[];
  excerpts?: {
    title: string;
    content: string;
  }[];
  
  // Features
  isFeatured: boolean;
  isRecommended: boolean;
  isBestseller: boolean;
  
  // Metadata
  tags?: string[];
  keywords?: string[];
  
  // Engagement
  viewCount: number;
  downloadCount: number;
  shareCount: number;
  rating?: {
    average: number;
    count: number;
  };
  
  // SEO
  slug: string;
  
  // Visibility
  isPublished: boolean;
  
  // Related Books
  relatedBooks?: mongoose.Types.ObjectId[];
  
  // Series Information (if part of a series)
  series?: {
    name: string;
    volume?: number;
    totalVolumes?: number;
  };
  
  // Metadata
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  
  // Timestamps
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Instance Methods
  incrementViewCount(): Promise<void>;
  incrementDownloadCount(): Promise<void>;
  incrementShareCount(): Promise<void>;
  updateRating(newRating: number): Promise<void>;
}

// Book Schema
const bookSchema = new Schema<IBook, IBookModel>(
  {
    // Basic Information
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters'],
      index: true
    },
    
    titleHindi: {
      type: String,
      trim: true,
      maxlength: [300, 'Hindi title cannot exceed 300 characters']
    },
    
    subtitle: {
      type: String,
      trim: true,
      maxlength: [500, 'Subtitle cannot exceed 500 characters']
    },
    
    // Author Information
    author: {
      type: String,
      enum: Object.values(BookAuthor),
      required: [true, 'Author is required'],
      index: true
    },
    
    authorName: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true
    },
    
    authorNameHindi: {
      type: String,
      trim: true
    },
    
    translator: {
      type: String,
      trim: true
    },
    
    // Book Details
    isbn: {
      type: String,
      trim: true,
      sparse: true,
      unique: true
    },
    
    publisher: {
      type: String,
      trim: true,
      default: 'The Bhaktivedanta Book Trust'
    },
    
    publishYear: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear() + 10
    },
    
    edition: {
      type: String,
      trim: true
    },
    
    pages: {
      type: Number,
      min: 1
    },
    
    // Description
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [10000, 'Description cannot exceed 10000 characters']
    },
    
    descriptionHindi: {
      type: String,
      trim: true,
      maxlength: [10000, 'Hindi description cannot exceed 10000 characters']
    },
    
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'Short description cannot exceed 500 characters']
    },
    
    // Categorization
    category: {
      type: String,
      enum: Object.values(BookCategory),
      required: [true, 'Category is required'],
      index: true
    },
    
    language: {
      type: String,
      enum: Object.values(BookLanguage),
      required: [true, 'Language is required'],
      default: BookLanguage.ENGLISH
    },
    
    formats: [{
      type: String,
      enum: Object.values(BookFormat)
    }],
    
    // Images
    coverImage: {
      type: String,
      required: [true, 'Cover image is required'],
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
    
    // Availability
    status: {
      type: String,
      enum: Object.values(BookStatus),
      default: BookStatus.AVAILABLE,
      index: true
    },
    
    isAvailableForDownload: {
      type: Boolean,
      default: false
    },
    
    isAvailableForPurchase: {
      type: Boolean,
      default: true
    },
    
    isAvailableOnline: {
      type: Boolean,
      default: false
    },
    
    // Pricing
    price: {
      amount: {
        type: Number,
        min: 0
      },
      currency: {
        type: String,
        default: 'INR'
      },
      discountedPrice: {
        type: Number,
        min: 0
      }
    },
    
    // External Links
    externalLinks: {
      purchase: {
        iskconStore: { type: String, trim: true },
        amazon: { type: String, trim: true },
        flipkart: { type: String, trim: true },
        other: { type: String, trim: true }
      },
      read: {
        vedabase: { type: String, trim: true },
        archive: { type: String, trim: true },
        other: { type: String, trim: true }
      },
      download: {
        pdf: { type: String, trim: true },
        epub: { type: String, trim: true },
        mobi: { type: String, trim: true }
      }
    },
    
    // Content
    tableOfContents: [{
      type: String,
      trim: true
    }],
    
    excerpts: [{
      title: {
        type: String,
        trim: true
      },
      content: {
        type: String,
        trim: true
      }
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
    
    isBestseller: {
      type: Boolean,
      default: false
    },
    
    // Metadata
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    
    keywords: [{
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
    
    rating: {
      average: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
      },
      count: {
        type: Number,
        min: 0,
        default: 0
      }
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
      default: false,
      index: true
    },
    
    // Related Books
    relatedBooks: [{
      type: Schema.Types.ObjectId,
      ref: 'Book'
    }],
    
    // Series Information
    series: {
      name: { type: String, trim: true },
      volume: { type: Number, min: 1 },
      totalVolumes: { type: Number, min: 1 }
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

bookSchema.index({ title: 'text', description: 'text' });
bookSchema.index({ author: 1, isPublished: 1 });
bookSchema.index({ category: 1, isPublished: 1 });
bookSchema.index({ slug: 1 });
bookSchema.index({ tags: 1 });
bookSchema.index({ 'rating.average': -1 });
bookSchema.index({ viewCount: -1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

// Generate slug
bookSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isNew) {
    const baseSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    this.slug = baseSlug;
  }
  next();
});

// Set thumbnail from cover if not provided
bookSchema.pre('save', function(next) {
  if (!this.thumbnailImage && this.coverImage) {
    this.thumbnailImage = this.coverImage;
  }
  next();
});

// Set default format if not provided
bookSchema.pre('save', function(next) {
  if (!this.formats || this.formats.length === 0) {
    this.formats = [BookFormat.PAPERBACK];
  }
  next();
});

// ==================== INSTANCE METHODS ====================

// Increment view count
bookSchema.methods.incrementViewCount = async function(): Promise<void> {
  this.viewCount += 1;
  await this.save();
};

// Increment download count
bookSchema.methods.incrementDownloadCount = async function(): Promise<void> {
  this.downloadCount += 1;
  await this.save();
};

// Increment share count
bookSchema.methods.incrementShareCount = async function(): Promise<void> {
  this.shareCount += 1;
  await this.save();
};

// Update rating
bookSchema.methods.updateRating = async function(newRating: number): Promise<void> {
  if (newRating < 0 || newRating > 5) {
    throw new Error('Rating must be between 0 and 5');
  }
  
  const currentTotal = this.rating.average * this.rating.count;
  this.rating.count += 1;
  this.rating.average = (currentTotal + newRating) / this.rating.count;
  
  await this.save();
};

// ==================== STATIC METHODS ====================

// Get books by author
bookSchema.statics.getByAuthor = function(
  author: BookAuthor,
  limit?: number
): Promise<IBook[]> {
  const query = this.find({
    author,
    isPublished: true
  })
    .sort({ publishYear: -1, title: 1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get all Srila Prabhupada books
bookSchema.statics.getPrabhupadaBooks = function(limit?: number) {
  return (this as IBookModel).getByAuthor(BookAuthor.SRILA_PRABHUPADA, limit);
};
// bookSchema.statics.getPrabhupadaBooks = function(
//   limit?: number
// ): Promise<IBook[]> {
//   return this.getByAuthor(BookAuthor.SRILA_PRABHUPADA, limit);
// };

// Get all Bhakti Vikas Swami books
bookSchema.statics.getBhaktiVikasBooks = function(limit?: number) {
  return (this as IBookModel).getByAuthor(BookAuthor.BHAKTI_VIKAS_SWAMI, limit);
};
// bookSchema.statics.getBhaktiVikasBooks = function(
//   limit?: number
// ): Promise<IBook[]> {
//   return this.getByAuthor(BookAuthor.BHAKTI_VIKAS_SWAMI, limit);
// };

// Get books by category
bookSchema.statics.getByCategory = function(
  category: BookCategory,
  limit?: number
): Promise<IBook[]> {
  const query = this.find({
    category,
    isPublished: true
  })
    .sort({ viewCount: -1, title: 1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get featured books
bookSchema.statics.getFeatured = function(limit: number = 10): Promise<IBook[]> {
  return this.find({
    isFeatured: true,
    isPublished: true
  })
    .sort({ publishYear: -1 })
    .limit(limit);
};

// Get recommended books
bookSchema.statics.getRecommended = function(limit: number = 10): Promise<IBook[]> {
  return this.find({
    isRecommended: true,
    isPublished: true
  })
    .sort({ 'rating.average': -1 })
    .limit(limit);
};

// Get bestsellers
bookSchema.statics.getBestsellers = function(limit: number = 10): Promise<IBook[]> {
  return this.find({
    isBestseller: true,
    isPublished: true
  })
    .sort({ viewCount: -1 })
    .limit(limit);
};

// Get most popular books
bookSchema.statics.getPopular = function(limit: number = 10): Promise<IBook[]> {
  return this.find({
    isPublished: true
  })
    .sort({ viewCount: -1, downloadCount: -1 })
    .limit(limit);
};

// Get top rated books
bookSchema.statics.getTopRated = function(limit: number = 10): Promise<IBook[]> {
  return this.find({
    isPublished: true,
    'rating.count': { $gte: 5 } // At least 5 ratings
  })
    .sort({ 'rating.average': -1 })
    .limit(limit);
};

// Get new releases
bookSchema.statics.getNewReleases = function(limit: number = 10): Promise<IBook[]> {
  return this.find({
    isPublished: true
  })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(limit);
};

// Get book by slug
bookSchema.statics.getBySlug = function(slug: string): Promise<IBook | null> {
  return this.findOne({ 
    slug,
    isPublished: true 
  })
    .populate('relatedBooks', 'title coverImage slug author')
    .populate('createdBy', 'name email');
};

// Search books
bookSchema.statics.search = function(
  query: string,
  limit: number = 20
): Promise<IBook[]> {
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

// Get books by series
bookSchema.statics.getBySeries = function(seriesName: string): Promise<IBook[]> {
  return this.find({
    'series.name': seriesName,
    isPublished: true
  })
    .sort({ 'series.volume': 1 });
};

// Get downloadable books
bookSchema.statics.getDownloadable = function(limit?: number): Promise<IBook[]> {
  const query = this.find({
    isAvailableForDownload: true,
    isPublished: true
  })
    .sort({ downloadCount: -1 });
  
  if (limit) query.limit(limit);
  
  return query;
};

// Get books statistics
bookSchema.statics.getStats = async function(): Promise<any> {
  const stats = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: '$author',
        count: { $sum: 1 },
        totalViews: { $sum: '$viewCount' },
        totalDownloads: { $sum: '$downloadCount' },
        avgRating: { $avg: '$rating.average' }
      }
    }
  ]);
  
  const overall = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: null,
        totalBooks: { $sum: 1 },
        totalViews: { $sum: '$viewCount' },
        totalDownloads: { $sum: '$downloadCount' },
        totalShares: { $sum: '$shareCount' },
        avgRating: { $avg: '$rating.average' }
      }
    }
  ]);
  
  return {
    byAuthor: stats,
    overall: overall[0] || {
      totalBooks: 0,
      totalViews: 0,
      totalDownloads: 0,
      totalShares: 0,
      avgRating: 0
    }
  };
};

// Get books count by author
bookSchema.statics.getCountByAuthor = async function(): Promise<any> {
  const counts = await this.aggregate([
    { $match: { isPublished: true } },
    {
      $group: {
        _id: '$author',
        count: { $sum: 1 }
      }
    }
  ]);
  
  const result: any = {
    srilaPrabhupada: 0,
    bhaktiVikasSwami: 0,
    other: 0
  };
  
  counts.forEach(item => {
    if (item._id === BookAuthor.SRILA_PRABHUPADA) {
      result.srilaPrabhupada = item.count;
    } else if (item._id === BookAuthor.BHAKTI_VIKAS_SWAMI) {
      result.bhaktiVikasSwami = item.count;
    } else {
      result.other = item.count;
    }
  });
  
  return result;
};

// ==================== VIRTUAL FIELDS ====================

// Virtual for has discount
bookSchema.virtual('hasDiscount').get(function() {
  return this.price?.discountedPrice && 
         this.price.discountedPrice < this.price.amount;
});

// Virtual for discount percentage
bookSchema.virtual('discountPercentage').get(function() {
  const self = this as any;
  if (!self.hasDiscount || !self.price) return 0;
  return Math.round(((self.price.amount - (self.price.discountedPrice || 0)) / self.price.amount) * 100);
});


// Virtual for display price
bookSchema.virtual('displayPrice').get(function() {
  const self = this as any;
  if (!self.price) return null;
  const price = self.hasDiscount ? self.price.discountedPrice : self.price.amount;
  return `${self.price.currency} ${price}`;
});


// Virtual for has external links
bookSchema.virtual('hasExternalLinks').get(function() {
  return Boolean(
    this.externalLinks?.purchase?.iskconStore ||
    this.externalLinks?.purchase?.amazon ||
    this.externalLinks?.read?.vedabase ||
    this.externalLinks?.download?.pdf
  );
});

// ==================== EXPORT MODEL ====================

interface IBookModel extends Model<IBook> {
  getByAuthor(author: BookAuthor, limit?: number): Promise<IBook[]>;
  getPrabhupadaBooks(limit?: number): Promise<IBook[]>;
  getBhaktiVikasBooks(limit?: number): Promise<IBook[]>;
  getByCategory(category: BookCategory, limit?: number): Promise<IBook[]>;
  getFeatured(limit?: number): Promise<IBook[]>;
  getRecommended(limit?: number): Promise<IBook[]>;
  getBestsellers(limit?: number): Promise<IBook[]>;
  getPopular(limit?: number): Promise<IBook[]>;
  getTopRated(limit?: number): Promise<IBook[]>;
  getNewReleases(limit?: number): Promise<IBook[]>;
  getBySlug(slug: string): Promise<IBook | null>;
  search(query: string, limit?: number): Promise<IBook[]>;
  getBySeries(seriesName: string): Promise<IBook[]>;
  getDownloadable(limit?: number): Promise<IBook[]>;
  getStats(): Promise<any>;
  getCountByAuthor(): Promise<any>;
}

const Book = mongoose.model<IBook, IBookModel>('Book', bookSchema);

export default Book;

/**
 * USAGE EXAMPLES:
 * 
 * // Get Srila Prabhupada's books
 * const prabhupadaBooks = await Book.getPrabhupadaBooks();
 * 
 * // Get Bhakti Vikas Swami's books
 * const bvBooks = await Book.getBhaktiVikasBooks();
 * 
 * // Get philosophy books
 * const philosophyBooks = await Book.getByCategory(BookCategory.PHILOSOPHY, 20);
 * 
 * // Get featured books
 * const featured = await Book.getFeatured(10);
 * 
 * // Search books
 * const results = await Book.search('bhagavad gita', 10);
 * 
 * // Get book by slug
 * const book = await Book.getBySlug('bhagavad-gita-as-it-is');
 * 
 * // Track engagement
 * await book.incrementViewCount();
 * await book.incrementDownloadCount();
 * 
 * // Update rating
 * await book.updateRating(5);
 * 
 * // Get statistics
 * const stats = await Book.getStats();
 * const counts = await Book.getCountByAuthor();
 */