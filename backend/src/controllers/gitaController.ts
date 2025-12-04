import { Request, Response, NextFunction } from 'express';
import Verse from '../models/Gita';
import User from '../models/User';

/**
 * Gita Controller
 * Handles Bhagavad Gita verses (all 700 verses across 18 chapters)
 * 
 * User Functions:
 * - Browse chapters
 * - Read verses
 * - Listen to audio recitation
 * - Search verses
 * - Favorite verses
 * - Verse of the day
 * 
 * Admin Functions:
 * - Add/update verses
 * - Manage audio files
 */

// ==================== USER FUNCTIONS ====================

/**
 * @desc    Get all chapters summary
 * @route   GET /api/gita/chapters
 * @access  Public
 */
export const getAllChapters = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const chapters = await Verse.getAllChapters();

    res.status(200).json({
      success: true,
      count: chapters.length,
      data: chapters,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get all verses of a chapter
 * @route   GET /api/gita/chapters/:chapterNumber/verses
 * @access  Public
 */
export const getChapterVerses = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { chapterNumber } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const chapter = Number(chapterNumber);

    if (chapter < 1 || chapter > 18) {
      res.status(400).json({
        success: false,
        message: 'Chapter number must be between 1 and 18',
      });
      return;
    }

    const verses = await Verse.getChapterVerses(
      chapter,
      Number(page),
      Number(limit)
    );

    const total = await Verse.countDocuments({ chapterNumber: chapter });

    res.status(200).json({
      success: true,
      count: verses.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: verses,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get specific verse by chapter and verse number
 * @route   GET /api/gita/chapters/:chapterNumber/verses/:verseNumber
 * @access  Public
 */
export const getVerse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { chapterNumber, verseNumber } = req.params;

    const verse = await Verse.getVerse(
      Number(chapterNumber),
      Number(verseNumber)
    );

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    // Increment view count
    await verse.incrementViewCount();

    // Get previous and next verses for navigation
    const previousVerse = await verse.getPreviousVerse();
    const nextVerse = await verse.getNextVerse();

    res.status(200).json({
      success: true,
      data: {
        verse,
        navigation: {
          previous: previousVerse ? {
            verseId: previousVerse.verseId,
            chapterNumber: previousVerse.chapterNumber,
            verseNumber: previousVerse.verseNumber,
          } : null,
          next: nextVerse ? {
            verseId: nextVerse.verseId,
            chapterNumber: nextVerse.chapterNumber,
            verseNumber: nextVerse.verseNumber,
          } : null,
        },
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get verse by verse ID (e.g., BG_2.47)
 * @route   GET /api/gita/verses/:verseId
 * @access  Public
 */
export const getVerseById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verseId } = req.params;

    const verse = await Verse.getByVerseId(verseId);

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    // Increment view count
    await verse.incrementViewCount();

    res.status(200).json({
      success: true,
      data: verse,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get verse by slug
 * @route   GET /api/gita/slug/:slug
 * @access  Public
 */
export const getVerseBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;

    const verse = await Verse.getBySlug(slug);

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    // Increment view count
    await verse.incrementViewCount();

    res.status(200).json({
      success: true,
      data: verse,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get verse of the day (deterministic based on date)
 * @route   GET /api/gita/verse-of-the-day
 * @access  Public
 */
export const getVerseOfTheDay = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const verse = await Verse.getVerseOfTheDay();

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: verse,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get random verse
 * @route   GET /api/gita/random
 * @access  Public
 */
export const getRandomVerse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const verse = await Verse.getRandomVerse();

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: verse,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Search verses
 * @route   GET /api/gita/search
 * @access  Public
 */
export const searchVerses = async (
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

    const verses = await Verse.searchVerses(
      q as string,
      Number(page),
      Number(limit)
    );

    const total = await Verse.countDocuments({
      $or: [
        { verseSanskrit: { $regex: q, $options: 'i' } },
        { verseTransliteration: { $regex: q, $options: 'i' } },
        { translationEnglish: { $regex: q, $options: 'i' } },
        { translationHindi: { $regex: q, $options: 'i' } },
        { purportEnglish: { $regex: q, $options: 'i' } },
        { purportHindi: { $regex: q, $options: 'i' } },
        { 'wordByWord.meaning': { $regex: q, $options: 'i' } },
      ],
    });

    res.status(200).json({
      success: true,
      count: verses.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: verses,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get verses by theme/tag
 * @route   GET /api/gita/theme/:theme
 * @access  Public
 */
export const getVersesByTheme = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { theme } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const verses = await Verse.getByTheme(
      theme,
      Number(page),
      Number(limit)
    );

    const total = await Verse.countDocuments({ themes: theme });

    res.status(200).json({
      success: true,
      count: verses.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: verses,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get popular verses (most viewed)
 * @route   GET /api/gita/popular
 * @access  Public
 */
export const getPopularVerses = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 20 } = req.query;

    const verses = await Verse.getPopular(Number(limit));

    res.status(200).json({
      success: true,
      count: verses.length,
      data: verses,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get most favorited verses
 * @route   GET /api/gita/most-favorited
 * @access  Public
 */
export const getMostFavorited = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 20 } = req.query;

    const verses = await Verse.getMostFavorited(Number(limit));

    res.status(200).json({
      success: true,
      count: verses.length,
      data: verses,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Favorite a verse
 * @route   POST /api/gita/verses/:verseId/favorite
 * @access  Private (User)
 */
export const favoriteVerse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verseId } = req.params;
    const userId = req.user?.id;

    const verse = await Verse.getByVerseId(verseId);

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    // Check if already favorited
    const favorites = user.gitaProgress?.favorites || [];
    const isFavorited = favorites.includes(verseId);

    if (isFavorited) {
      // Remove from favorites
      user.gitaProgress = user.gitaProgress || {
        lastReadChapter: 0,
        lastReadVerse: 0,
        completedChapters: [],
        totalVersesRead: 0,
        favorites: [],
      };
      user.gitaProgress.favorites = favorites.filter((id) => id !== verseId);
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Verse removed from favorites',
        isFavorited: false,
      });
    } else {
      // Add to favorites
      user.gitaProgress = user.gitaProgress || {
        lastReadChapter: 0,
        lastReadVerse: 0,
        completedChapters: [],
        totalVersesRead: 0,
        favorites: [],
      };
      user.gitaProgress.favorites.push(verseId);
      await user.save();

      // Increment favorite count on verse
      await verse.incrementFavoriteCount();

      res.status(200).json({
        success: true,
        message: 'Verse added to favorites',
        isFavorited: true,
      });
    }
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Share verse
 * @route   POST /api/gita/verses/:verseId/share
 * @access  Private (User)
 */
export const shareVerse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verseId } = req.params;

    const verse = await Verse.getByVerseId(verseId);

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    await verse.incrementShareCount();

    res.status(200).json({
      success: true,
      message: 'Share tracked successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update reading progress
 * @route   POST /api/gita/progress
 * @access  Private (User)
 */
export const updateReadingProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { chapterNumber, verseNumber } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    // Initialize gitaProgress if not exists
    if (!user.gitaProgress) {
      user.gitaProgress = {
        lastReadChapter: 0,
        lastReadVerse: 0,
        completedChapters: [],
        totalVersesRead: 0,
        favorites: [],
      };
    }

    // Update last read
    user.gitaProgress.lastReadChapter = chapterNumber;
    user.gitaProgress.lastReadVerse = verseNumber;
    user.gitaProgress.totalVersesRead += 1;

    // Check if chapter is completed (read all verses)
    const chapterVerseCount = await Verse.countDocuments({ chapterNumber });
    const userChapterReadCount = await Verse.countDocuments({
      chapterNumber,
      verseId: { $in: user.gitaProgress.favorites }, // This is simplified
    });

    if (
      userChapterReadCount === chapterVerseCount &&
      !user.gitaProgress.completedChapters.includes(chapterNumber)
    ) {
      user.gitaProgress.completedChapters.push(chapterNumber);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Reading progress updated',
      data: user.gitaProgress,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get user's reading progress
 * @route   GET /api/gita/my-progress
 * @access  Private (User)
 */
export const getMyProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;

    const user = await User.findById(userId).select('gitaProgress');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    // Calculate completion percentage
    const totalVerses = 700;
    const readVerses = user.gitaProgress?.totalVersesRead || 0;
    const completionPercentage = Math.round((readVerses / totalVerses) * 100);

    res.status(200).json({
      success: true,
      data: {
        ...user.gitaProgress,
        completionPercentage,
        totalVerses,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get user's favorite verses
 * @route   GET /api/gita/my-favorites
 * @access  Private (User)
 */
export const getMyFavorites = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;

    const user = await User.findById(userId).select('gitaProgress');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    const favoriteVerseIds = user.gitaProgress?.favorites || [];

    const verses = await Verse.find({
      verseId: { $in: favoriteVerseIds },
    }).select('verseId chapterNumber verseNumber verseSanskrit translationEnglish');

    res.status(200).json({
      success: true,
      count: verses.length,
      data: verses,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get Gita statistics
 * @route   GET /api/gita/statistics
 * @access  Public
 */
export const getGitaStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await Verse.getStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get chapter statistics
 * @route   GET /api/gita/chapters/:chapterNumber/statistics
 * @access  Public
 */
export const getChapterStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { chapterNumber } = req.params;

    const stats = await Verse.getChapterStats(Number(chapterNumber));

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
};

// ==================== ADMIN FUNCTIONS ====================

/**
 * @desc    Add new verse (Admin)
 * @route   POST /api/gita/admin/verses
 * @access  Private (Admin)
 */
export const addVerse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const verseData = req.body;

    const verse = await Verse.create(verseData);

    res.status(201).json({
      success: true,
      message: 'Verse added successfully',
      data: verse,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update verse (Admin)
 * @route   PUT /api/gita/admin/verses/:verseId
 * @access  Private (Admin)
 */
export const updateVerse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verseId } = req.params;
    const updates = req.body;

    const verse = await Verse.findOneAndUpdate(
      { verseId },
      updates,
      { new: true, runValidators: true }
    );

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Verse updated successfully',
      data: verse,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Delete verse (Admin)
 * @route   DELETE /api/gita/admin/verses/:verseId
 * @access  Private (Admin)
 */
export const deleteVerse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verseId } = req.params;

    const verse = await Verse.findOneAndDelete({ verseId });

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Verse deleted successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Bulk import verses (Admin)
 * @route   POST /api/gita/admin/bulk-import
 * @access  Private (Admin)
 */
export const bulkImportVerses = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verses } = req.body;

    if (!Array.isArray(verses) || verses.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Verses array is required',
      });
      return;
    }

    const importedVerses = await Verse.insertMany(verses, { ordered: false });

    res.status(201).json({
      success: true,
      message: `${importedVerses.length} verses imported successfully`,
      data: importedVerses,
    });
  } catch (error: any) {
    // Handle duplicate key errors
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Some verses already exist (duplicate verseId)',
        details: error.writeErrors,
      });
      return;
    }
    next(error);
  }
};

/**
 * @desc    Update audio for verse (Admin)
 * @route   PUT /api/gita/admin/verses/:verseId/audio
 * @access  Private (Admin)
 */
export const updateVerseAudio = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verseId } = req.params;
    const { audioUrl, speaker, duration } = req.body;

    const verse = await Verse.findOneAndUpdate(
      { verseId },
      {
        audioRecitation: {
          url: audioUrl,
          speaker,
          duration,
          format: 'mp3',
        },
      },
      { new: true }
    );

    if (!verse) {
      res.status(404).json({
        success: false,
        message: 'Verse not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Audio updated successfully',
      data: verse,
    });
  } catch (error: any) {
    next(error);
  }
};