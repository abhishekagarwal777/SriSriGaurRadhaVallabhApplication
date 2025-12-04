import { Request, Response, NextFunction } from 'express';
import Book, { BookAuthor, BookCategory, BookStatus, BookLanguage } from '../models/Book';
import User from '../models/User';

/**
 * Book Controller
 * Handles books library management
 * 
 * User Functions:
 * - Browse books by author, category
 * - Search books
 * - View book details
 * - Download books
 * - Rate and review books
 * 
 * Admin Functions:
 * - Add new books
 * - Update book details
 * - Delete books
 * - Manage availability
 */

// ==================== USER FUNCTIONS ====================

/**
 * @desc    Get all books
 * @route   GET /api/books
 * @access  Public
 */
export const getAllBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      author,
      category,
      language,
      format,
      status,
      featured,
      bestseller,
      search,
      page = 1,
      limit = 20,
      sort = '-createdAt',
    } = req.query;

    const query: any = {};

    // Filters
    if (author) query.author = author;
    if (category) query.category = category;
    if (language) query.language = language;
    if (format) query.formats = format;
    if (status) query.status = status;
    if (featured === 'true') query.isFeatured = true;
    if (bestseller === 'true') query.isBestseller = true;

    // Search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { titleHindi: { $regex: search, $options: 'i' } },
        { authorName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const books = await Book.find(query)
      .sort(sort as string)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .select('-__v');

    const total = await Book.countDocuments(query);

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get books by Srila Prabhupada
 * @route   GET /api/books/prabhupada
 * @access  Public
 */
export const getPrabhupadaBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      category,
      page = 1,
      limit = 20,
    } = req.query;

    const books = await Book.getPrabhupadaBooks(
      category as BookCategory,
      Number(page),
      Number(limit)
    );

    const total = await Book.countDocuments({
      author: BookAuthor.SRILA_PRABHUPADA,
      ...(category && { category }),
    });

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get books by Bhakti Vikas Swami
 * @route   GET /api/books/bhakti-vikas
 * @access  Public
 */
export const getBhaktiVikasBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      category,
      page = 1,
      limit = 20,
    } = req.query;

    const books = await Book.getBhaktiVikasBooks(
      category as BookCategory,
      Number(page),
      Number(limit)
    );

    const total = await Book.countDocuments({
      author: BookAuthor.BHAKTI_VIKAS_SWAMI,
      ...(category && { category }),
    });

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get books by category
 * @route   GET /api/books/category/:category
 * @access  Public
 */
export const getBooksByCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const books = await Book.getByCategory(
      category as BookCategory,
      Number(page),
      Number(limit)
    );

    const total = await Book.countDocuments({ category });

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get featured books
 * @route   GET /api/books/featured
 * @access  Public
 */
export const getFeaturedBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const books = await Book.getFeatured(Number(limit));

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get recommended books
 * @route   GET /api/books/recommended
 * @access  Public
 */
export const getRecommendedBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const books = await Book.getRecommended(Number(limit));

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get bestseller books
 * @route   GET /api/books/bestsellers
 * @access  Public
 */
export const getBestsellers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const books = await Book.getBestsellers(Number(limit));

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get popular books (most viewed)
 * @route   GET /api/books/popular
 * @access  Public
 */
export const getPopularBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const books = await Book.getPopular(Number(limit));

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get top rated books
 * @route   GET /api/books/top-rated
 * @access  Public
 */
export const getTopRatedBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const books = await Book.getTopRated(Number(limit));

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get new releases
 * @route   GET /api/books/new-releases
 * @access  Public
 */
export const getNewReleases = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const books = await Book.getNewReleases(Number(limit));

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get downloadable books
 * @route   GET /api/books/downloadable
 * @access  Public
 */
export const getDownloadableBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const books = await Book.getDownloadable(
      Number(page),
      Number(limit)
    );

    const total = await Book.countDocuments({ isAvailableForDownload: true });

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get books by series
 * @route   GET /api/books/series/:seriesName
 * @access  Public
 */
export const getBooksBySeries = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { seriesName } = req.params;

    const books = await Book.getBySeries(seriesName);

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get single book details
 * @route   GET /api/books/:id
 * @access  Public
 */
export const getBookById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    // Increment view count
    await book.incrementViewCount();

    // Get related books
    const relatedBooks = await Book.find({
      _id: { $ne: book._id },
      $or: [
        { author: book.author },
        { category: book.category },
        { tags: { $in: book.tags } },
      ],
      status: BookStatus.AVAILABLE,
    })
      .limit(6)
      .select('title coverImage author rating price');

    res.status(200).json({
      success: true,
      data: {
        book,
        relatedBooks,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get book by slug
 * @route   GET /api/books/slug/:slug
 * @access  Public
 */
export const getBookBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;

    const book = await Book.getBySlug(slug);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    // Increment view count
    await book.incrementViewCount();

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Search books
 * @route   GET /api/books/search
 * @access  Public
 */
export const searchBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q) {
      res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
      return;
    }

    const books = await Book.search(
      q as string,
      Number(page),
      Number(limit)
    );

    const total = await Book.countDocuments({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { titleHindi: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { authorName: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
      ],
    });

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: books,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track book download
 * @route   POST /api/books/:id/download
 * @access  Private
 */
export const trackDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    if (!book.isAvailableForDownload) {
      res.status(400).json({
        success: false,
        message: 'Book is not available for download',
      });
      return;
    }

    await book.incrementDownloadCount();

    res.status(200).json({
      success: true,
      message: 'Download tracked successfully',
      data: {
        downloadUrl: book.externalLinks?.download?.pdf,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track book share
 * @route   POST /api/books/:id/share
 * @access  Private
 */
export const trackShare = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    await book.incrementShareCount();

    res.status(200).json({
      success: true,
      message: 'Share tracked successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Rate a book
 * @route   POST /api/books/:id/rate
 * @access  Private
 */
export const rateBook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
      return;
    }

    const book = await Book.findById(id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    await book.updateRating(rating);

    res.status(200).json({
      success: true,
      message: 'Book rated successfully',
      data: {
        averageRating: book.rating.average,
        totalRatings: book.rating.count,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get books statistics
 * @route   GET /api/books/statistics/overview
 * @access  Public
 */
export const getBooksStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await Book.getStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get count by author
 * @route   GET /api/books/statistics/by-author
 * @access  Public
 */
export const getCountByAuthor = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const counts = await Book.getCountByAuthor();

    res.status(200).json({
      success: true,
      data: counts,
    });
  } catch (error: any) {
    next(error);
  }
};

// ==================== ADMIN FUNCTIONS ====================

/**
 * @desc    Add new book (Admin)
 * @route   POST /api/books/admin
 * @access  Private (Admin)
 */
export const addBook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookData = req.body;

    const book = await Book.create(bookData);

    res.status(201).json({
      success: true,
      message: 'Book added successfully',
      data: book,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update book (Admin)
 * @route   PUT /api/books/admin/:id
 * @access  Private (Admin)
 */
export const updateBook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const book = await Book.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: book,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Delete book (Admin)
 * @route   DELETE /api/books/admin/:id
 * @access  Private (Admin)
 */
export const deleteBook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const book = await Book.findByIdAndDelete(id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update book status (Admin)
 * @route   PUT /api/books/admin/:id/status
 * @access  Private (Admin)
 */
export const updateBookStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Object.values(BookStatus).includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
      return;
    }

    const book = await Book.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Book status updated successfully',
      data: book,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Toggle featured status (Admin)
 * @route   PUT /api/books/admin/:id/featured
 * @access  Private (Admin)
 */
export const toggleFeatured = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    book.isFeatured = !book.isFeatured;
    await book.save();

    res.status(200).json({
      success: true,
      message: `Book ${book.isFeatured ? 'marked as' : 'removed from'} featured`,
      data: book,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Toggle bestseller status (Admin)
 * @route   PUT /api/books/admin/:id/bestseller
 * @access  Private (Admin)
 */
export const toggleBestseller = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found',
      });
      return;
    }

    book.isBestseller = !book.isBestseller;
    await book.save();

    res.status(200).json({
      success: true,
      message: `Book ${book.isBestseller ? 'marked as' : 'removed from'} bestseller`,
      data: book,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Bulk import books (Admin)
 * @route   POST /api/books/admin/bulk-import
 * @access  Private (Admin)
 */
export const bulkImportBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { books } = req.body;

    if (!Array.isArray(books) || books.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Books array is required',
      });
      return;
    }

    const importedBooks = await Book.insertMany(books, { ordered: false });

    res.status(201).json({
      success: true,
      message: `${importedBooks.length} books imported successfully`,
      data: importedBooks,
    });
  } catch (error: any) {
    // Handle duplicate key errors
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Some books already exist (duplicate ISBN or slug)',
        details: error.writeErrors,
      });
      return;
    }
    next(error);
  }
};