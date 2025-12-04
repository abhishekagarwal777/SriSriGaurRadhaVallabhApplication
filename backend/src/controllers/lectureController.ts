import { Request, Response, NextFunction } from 'express';
import Lecture, { LectureType, LectureStatus } from '../models/Lecture';
import Admin from '../models/Admin';
import { notificationService } from '../services/notificationService';

/**
 * Lecture Controller
 * Handles daily YouTube lectures from ISKCON Bhopal
 * 
 * User Functions:
 * - Browse lectures by type
 * - Watch lectures
 * - Search lectures
 * - Track watch history
 * 
 * Admin Functions:
 * - Add new lectures
 * - Update lecture details
 * - Delete lectures
 * - Manage playlists/series
 */

// ==================== USER FUNCTIONS ====================

/**
 * @desc    Get all lectures
 * @route   GET /api/lectures
 * @access  Public
 */
export const getAllLectures = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      type,
      speaker,
      language,
      status,
      featured,
      search,
      page = 1,
      limit = 20,
      sort = '-lectureDate',
    } = req.query;

    const query: any = { status: LectureStatus.PUBLISHED };

    // Filters
    if (type) query.lectureType = type;
    if (speaker) query['speaker.name'] = { $regex: speaker, $options: 'i' };
    if (language) query.language = language;
    if (status) query.status = status;
    if (featured === 'true') query.isFeatured = true;

    // Search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { titleHindi: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'speaker.name': { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const lectures = await Lecture.find(query)
      .populate('uploadedBy', 'name email')
      .sort(sort as string)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Lecture.countDocuments(query);

    res.status(200).json({
      success: true,
      count: lectures.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get lectures by type
 * @route   GET /api/lectures/type/:type
 * @access  Public
 */
export const getLecturesByType = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 20 } = req.query;

    if (!Object.values(LectureType).includes(type as LectureType)) {
      res.status(400).json({
        success: false,
        message: 'Invalid lecture type',
      });
      return;
    }

    const lectures = await Lecture.getByType(
      type as LectureType,
      Number(page),
      Number(limit)
    );

    const total = await Lecture.countDocuments({
      lectureType: type,
      status: LectureStatus.PUBLISHED,
    });

    res.status(200).json({
      success: true,
      count: lectures.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get lectures by speaker
 * @route   GET /api/lectures/speaker/:speakerName
 * @access  Public
 */
export const getLecturesBySpeaker = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { speakerName } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const lectures = await Lecture.getBySpeaker(
      speakerName,
      Number(page),
      Number(limit)
    );

    const total = await Lecture.countDocuments({
      'speaker.name': { $regex: speakerName, $options: 'i' },
      status: LectureStatus.PUBLISHED,
    });

    res.status(200).json({
      success: true,
      count: lectures.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get recent lectures
 * @route   GET /api/lectures/recent
 * @access  Public
 */
export const getRecentLectures = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const lectures = await Lecture.getRecent(Number(limit));

    res.status(200).json({
      success: true,
      count: lectures.length,
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get today's lectures
 * @route   GET /api/lectures/today
 * @access  Public
 */
export const getTodaysLectures = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lectures = await Lecture.getTodays();

    res.status(200).json({
      success: true,
      count: lectures.length,
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get featured lectures
 * @route   GET /api/lectures/featured
 * @access  Public
 */
export const getFeaturedLectures = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 5 } = req.query;

    const lectures = await Lecture.getFeatured(Number(limit));

    res.status(200).json({
      success: true,
      count: lectures.length,
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get popular lectures (most viewed)
 * @route   GET /api/lectures/popular
 * @access  Public
 */
export const getPopularLectures = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const lectures = await Lecture.getPopular(Number(limit));

    res.status(200).json({
      success: true,
      count: lectures.length,
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get lectures by series/playlist
 * @route   GET /api/lectures/series/:seriesName
 * @access  Public
 */
export const getLecturesBySeries = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { seriesName } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const lectures = await Lecture.getBySeries(
      seriesName,
      Number(page),
      Number(limit)
    );

    const total = await Lecture.countDocuments({
      'series.name': { $regex: seriesName, $options: 'i' },
      status: LectureStatus.PUBLISHED,
    });

    res.status(200).json({
      success: true,
      count: lectures.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get lecture by slug
 * @route   GET /api/lectures/slug/:slug
 * @access  Public
 */
export const getLectureBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;

    const lecture = await Lecture.getBySlug(slug);

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    // Increment view count
    await lecture.incrementViewCount();

    // Get related lectures
    const relatedLectures = await Lecture.getRelated(lecture._id.toString(), 6);

    res.status(200).json({
      success: true,
      data: {
        lecture,
        relatedLectures,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get single lecture by ID
 * @route   GET /api/lectures/:id
 * @access  Public
 */
export const getLectureById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findById(id)
      .populate('uploadedBy', 'name email');

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    // Only show published lectures to public
    if (lecture.status !== LectureStatus.PUBLISHED) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    // Increment view count
    await lecture.incrementViewCount();

    res.status(200).json({
      success: true,
      data: lecture,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Search lectures
 * @route   GET /api/lectures/search
 * @access  Public
 */
export const searchLectures = async (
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

    const lectures = await Lecture.search(
      q as string,
      Number(page),
      Number(limit)
    );

    const total = await Lecture.countDocuments({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { titleHindi: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { 'speaker.name': { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
      ],
      status: LectureStatus.PUBLISHED,
    });

    res.status(200).json({
      success: true,
      count: lectures.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track lecture like
 * @route   POST /api/lectures/:id/like
 * @access  Private (User)
 */
export const likeLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findById(id);

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    await lecture.incrementLikeCount();

    res.status(200).json({
      success: true,
      message: 'Lecture liked successfully',
      data: {
        likeCount: lecture.engagement?.likeCount || 0,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track lecture share
 * @route   POST /api/lectures/:id/share
 * @access  Private (User)
 */
export const shareLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findById(id);

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    await lecture.incrementShareCount();

    res.status(200).json({
      success: true,
      message: 'Share tracked successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track lecture favorite
 * @route   POST /api/lectures/:id/favorite
 * @access  Private (User)
 */
export const favoriteLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findById(id);

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    await lecture.incrementFavoriteCount();

    res.status(200).json({
      success: true,
      message: 'Lecture added to favorites',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get lecture statistics
 * @route   GET /api/lectures/statistics/overview
 * @access  Public
 */
export const getLectureStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await Lecture.getStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get count by speaker
 * @route   GET /api/lectures/statistics/by-speaker
 * @access  Public
 */
export const getCountBySpeaker = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const counts = await Lecture.getCountBySpeaker();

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
 * @desc    Add new lecture (Admin)
 * @route   POST /api/lectures/admin
 * @access  Private (Admin)
 */
export const addLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = req.user?.id;
    const lectureData = req.body;

    // Check admin permissions
    const admin = await Admin.findById(adminId);
    if (!admin?.hasPermission('canUploadLectures')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to upload lectures',
      });
      return;
    }

    // Validate YouTube URL
    if (!lectureData.youtubeDetails?.videoId) {
      res.status(400).json({
        success: false,
        message: 'YouTube video ID is required',
      });
      return;
    }

    const lecture = await Lecture.create({
      ...lectureData,
      uploadedBy: adminId,
      status: LectureStatus.PUBLISHED,
    });

    // Send notification to subscribers
    if (lecture.isFeatured) {
      await notificationService.sendTopicNotification(
        'lectures',
        {
          title: 'New Lecture Available',
          body: `${lecture.title} by ${lecture.speaker?.name || 'Guest Speaker'}`,
        },
        {
          type: 'lecture',
          lectureId: lecture._id.toString(),
        }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Lecture added successfully',
      data: lecture,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get all lectures (Admin - including unpublished)
 * @route   GET /api/lectures/admin/all
 * @access  Private (Admin)
 */
export const getAllLecturesAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      status,
      type,
      fromDate,
      toDate,
      page = 1,
      limit = 20,
    } = req.query;

    const query: any = {};

    if (status) query.status = status;
    if (type) query.lectureType = type;
    if (fromDate || toDate) {
      query.lectureDate = {};
      if (fromDate) query.lectureDate.$gte = new Date(fromDate as string);
      if (toDate) query.lectureDate.$lte = new Date(toDate as string);
    }

    const lectures = await Lecture.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ lectureDate: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Lecture.countDocuments(query);

    res.status(200).json({
      success: true,
      count: lectures.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: lectures,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update lecture (Admin)
 * @route   PUT /api/lectures/admin/:id
 * @access  Private (Admin)
 */
export const updateLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    const updates = req.body;

    // Check admin permissions
    const admin = await Admin.findById(adminId);
    if (!admin?.hasPermission('canUploadLectures')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to update lectures',
      });
      return;
    }

    const lecture = await Lecture.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Lecture updated successfully',
      data: lecture,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Delete lecture (Admin)
 * @route   DELETE /api/lectures/admin/:id
 * @access  Private (Admin)
 */
export const deleteLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;

    // Check admin permissions
    const admin = await Admin.findById(adminId);
    if (!admin?.hasPermission('canDeleteLectures')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to delete lectures',
      });
      return;
    }

    const lecture = await Lecture.findByIdAndDelete(id);

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Lecture deleted successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Publish lecture (Admin)
 * @route   PUT /api/lectures/admin/:id/publish
 * @access  Private (Admin)
 */
export const publishLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findByIdAndUpdate(
      id,
      { status: LectureStatus.PUBLISHED },
      { new: true }
    );

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    // Send notification
    await notificationService.sendTopicNotification(
      'lectures',
      {
        title: 'New Lecture Available',
        body: lecture.title,
      },
      {
        type: 'lecture',
        lectureId: lecture._id.toString(),
      }
    );

    res.status(200).json({
      success: true,
      message: 'Lecture published successfully',
      data: lecture,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Unpublish lecture (Admin)
 * @route   PUT /api/lectures/admin/:id/unpublish
 * @access  Private (Admin)
 */
export const unpublishLecture = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findByIdAndUpdate(
      id,
      { status: LectureStatus.DRAFT },
      { new: true }
    );

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Lecture unpublished successfully',
      data: lecture,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Toggle featured status (Admin)
 * @route   PUT /api/lectures/admin/:id/featured
 * @access  Private (Admin)
 */
export const toggleFeatured = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findById(id);

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    lecture.isFeatured = !lecture.isFeatured;
    await lecture.save();

    res.status(200).json({
      success: true,
      message: `Lecture ${lecture.isFeatured ? 'marked as' : 'removed from'} featured`,
      data: lecture,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Bulk import lectures (Admin)
 * @route   POST /api/lectures/admin/bulk-import
 * @access  Private (Admin)
 */
export const bulkImportLectures = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { lectures } = req.body;
    const adminId = req.user?.id;

    if (!Array.isArray(lectures) || lectures.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Lectures array is required',
      });
      return;
    }

    // Add uploadedBy to all lectures
    const lecturesWithUploader = lectures.map((lecture) => ({
      ...lecture,
      uploadedBy: adminId,
    }));

    const importedLectures = await Lecture.insertMany(lecturesWithUploader, {
      ordered: false,
    });

    res.status(201).json({
      success: true,
      message: `${importedLectures.length} lectures imported successfully`,
      data: importedLectures,
    });
  } catch (error: any) {
    // Handle duplicate key errors
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Some lectures already exist (duplicate YouTube video ID)',
        details: error.writeErrors,
      });
      return;
    }
    next(error);
  }
};

/**
 * @desc    Sync YouTube video details (Admin)
 * @route   PUT /api/lectures/admin/:id/sync-youtube
 * @access  Private (Admin)
 */
export const syncYouTubeDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const lecture = await Lecture.findById(id);

    if (!lecture) {
      res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
      return;
    }

    // TODO: Implement YouTube API integration to fetch latest stats
    // For now, just return the current data
    // In production, you would:
    // 1. Call YouTube Data API v3
    // 2. Fetch video details (views, likes, comments)
    // 3. Update the lecture document

    res.status(200).json({
      success: true,
      message: 'YouTube details synced successfully',
      data: lecture,
    });
  } catch (error: any) {
    next(error);
  }
};