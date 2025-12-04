import { Request, Response, NextFunction } from 'express';
import Darshan, { DarshanType, DarshanStatus } from '../models/Darshan';
import Admin from '../models/Admin';
import User from '../models/User';
import { uploadDarshanImages, deleteImageByUrl, uploadImage } from '../services/cloudinaryService';
import { sendNewDarshanNotification } from '../services/notificationService';
import { AppError } from '../middleware/errorHandler';
import mongoose from 'mongoose';

/**
 * Darshan Controller
 * Handles daily darshan photo galleries
 * 
 * User Functions:
 * - View daily darshan
 * - View darshan by date/type
 * - Download darshan images
 * 
 * Admin Functions:
 * - Upload darshan photos
 * - Manage darshan galleries
 * - Delete darshan
 */

// ==================== USER FUNCTIONS ====================

/**
 * @desc    Get today's darshan
 * @route   GET /api/darshan/today
 * @access  Public
 */
export const getTodaysDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const darshan = await Darshan.find({
      darshanDate: { $gte: today, $lt: tomorrow },
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanTime: 1 });

    res.status(200).json({
      success: true,
      count: darshan.length,
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get darshan by date
 * @route   GET /api/darshan/date/:date
 * @access  Public
 */
export const getDarshanByDate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { date } = req.params;

    const darshanDate = new Date(date);
    if (isNaN(darshanDate.getTime())) {
      res.status(400).json({
        success: false,
        message: 'Invalid date format',
      });
      return;
    }

    const nextDay = new Date(darshanDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const darshan = await Darshan.find({
      darshanDate: { $gte: darshanDate, $lt: nextDay },
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanTime: 1 });

    res.status(200).json({
      success: true,
      count: darshan.length,
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get darshan by type
 * @route   GET /api/darshan/type/:type
 * @access  Public
 */
export const getDarshanByType = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { type } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    if (!Object.values(DarshanType).includes(type as DarshanType)) {
      res.status(400).json({
        success: false,
        message: 'Invalid darshan type',
      });
      return;
    }

    const darshan = await Darshan.find({
      darshanType: type,
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Darshan.countDocuments({
      darshanType: type,
      status: DarshanStatus.PUBLISHED,
    });

    res.status(200).json({
      success: true,
      count: darshan.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get recent darshan
 * @route   GET /api/darshan/recent
 * @access  Public
 */
export const getRecentDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    const darshan = await Darshan.find({
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanDate: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      count: darshan.length,
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get featured darshan
 * @route   GET /api/darshan/featured
 * @access  Public
 */
export const getFeaturedDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 5;

    const darshan = await Darshan.find({
      status: DarshanStatus.PUBLISHED,
      isFeatured: true,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanDate: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      count: darshan.length,
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get darshan by date range
 * @route   GET /api/darshan/date-range
 * @access  Public
 */
export const getDarshanByDateRange = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { startDate, endDate } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        message: 'Start date and end date are required',
      });
      return;
    }

    const start = new Date(startDate as string);
    const end = new Date(endDate as string);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      res.status(400).json({
        success: false,
        message: 'Invalid date format',
      });
      return;
    }

    const darshan = await Darshan.find({
      darshanDate: { $gte: start, $lte: end },
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Darshan.countDocuments({
      darshanDate: { $gte: start, $lte: end },
      status: DarshanStatus.PUBLISHED,
    });

    res.status(200).json({
      success: true,
      count: darshan.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get festival darshan
 * @route   GET /api/darshan/festival/:festivalId
 * @access  Public
 */
export const getFestivalDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { festivalId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const darshan = await Darshan.find({
      festival: festivalId,
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Darshan.countDocuments({
      festival: festivalId,
      status: DarshanStatus.PUBLISHED,
    });

    res.status(200).json({
      success: true,
      count: darshan.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get darshan by slug
 * @route   GET /api/darshan/slug/:slug
 * @access  Public
 */
export const getDarshanBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;

    const darshan = await Darshan.findOne({
      slug,
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email');

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    // Increment view count
    await Darshan.findByIdAndUpdate(darshan._id, {
      $inc: { viewCount: 1 }
    });

    res.status(200).json({
      success: true,
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get single darshan by ID
 * @route   GET /api/darshan/:id
 * @access  Public
 */
export const getDarshanById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const darshan = await Darshan.findById(id)
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email');

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    // Only show published darshan to public
    if (darshan.status !== DarshanStatus.PUBLISHED) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    // Increment view count
    await Darshan.findByIdAndUpdate(darshan._id, {
      $inc: { viewCount: 1 }
    });

    res.status(200).json({
      success: true,
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Search darshan
 * @route   GET /api/darshan/search
 * @access  Public
 */
export const searchDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    if (!q) {
      res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
      return;
    }

    const searchQuery = {
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
      ],
      status: DarshanStatus.PUBLISHED,
    };

    const darshan = await Darshan.find(searchQuery)
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Darshan.countDocuments(searchQuery);

    res.status(200).json({
      success: true,
      count: darshan.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track darshan download
 * @route   POST /api/darshan/:id/download
 * @access  Private
 */
export const trackDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    await Darshan.findByIdAndUpdate(darshan._id, {
      $inc: { downloadCount: 1 }
    });

    res.status(200).json({
      success: true,
      message: 'Download tracked successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track darshan share
 * @route   POST /api/darshan/:id/share
 * @access  Private
 */
export const trackShare = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    await Darshan.findByIdAndUpdate(darshan._id, {
      $inc: { shareCount: 1 }
    });

    res.status(200).json({
      success: true,
      message: 'Share tracked successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get darshan statistics
 * @route   GET /api/darshan/statistics/overview
 * @access  Public
 */
export const getDarshanStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const total = await Darshan.countDocuments({ status: DarshanStatus.PUBLISHED });
    const totalImages = await Darshan.aggregate([
      { $match: { status: DarshanStatus.PUBLISHED } },
      { $project: { imageCount: { $size: '$images' } } },
      { $group: { _id: null, total: { $sum: '$imageCount' } } },
    ]);

    const stats = {
      totalDarshan: total,
      totalImages: totalImages.length > 0 ? totalImages[0].total : 0,
      byType: await Darshan.aggregate([
        { $match: { status: DarshanStatus.PUBLISHED } },
        { $group: { _id: '$darshanType', count: { $sum: 1 } } },
      ]),
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get most viewed darshan
 * @route   GET /api/darshan/most-viewed
 * @access  Public
 */
export const getMostViewedDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    const darshan = await Darshan.find({
      status: DarshanStatus.PUBLISHED,
    })
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ viewCount: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      count: darshan.length,
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

// ==================== ADMIN FUNCTIONS ====================

/**
 * @desc    Upload darshan photos (Admin)
 * @route   POST /api/darshan/admin/upload
 * @access  Private (Admin)
 */
export const uploadDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = req.user?.id;
    const {
      darshanDate,
      darshanType,
      darshanTime,
      title,
      titleHindi,
      description,
      descriptionHindi,
      festivalId,
      backgroundMusic,
      tags,
      isFeatured,
    } = req.body;

    // Check admin permissions
    const admin = await Admin.findById(adminId);
    if (!admin?.hasPermission('canUploadDarshan')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to upload darshan',
      });
      return;
    }

    // Handle file uploads
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({
        success: false,
        message: 'At least one image is required',
      });
      return;
    }

    // Validate number of images (10-30 as per DRD)
    if (files.length < 10 || files.length > 30) {
      res.status(400).json({
        success: false,
        message: 'Please upload between 10 and 30 images',
      });
      return;
    }

    // Upload images to Cloudinary
    const result = await uploadDarshanImages(files);
    
    if (!result.success) {
      res.status(500).json({
        success: false,
        message: 'Failed to upload images to cloud storage',
      });
      return;
    }

    // Create image objects with URLs from Cloudinary
    const images = result.secureUrls.map((url: string, index: number) => ({
      url,
      thumbnailUrl: url, // Use same URL or generate thumbnail
      caption: files[index].originalname,
      captionHindi: '',
      order: index,
      width: 1920,
      height: 1080,
      fileSize: files[index].size,
      uploadedAt: new Date(),
    }));

    // Create darshan entry
    const darshan = await Darshan.create({
      darshanDate: new Date(darshanDate),
      darshanType,
      darshanTime: darshanTime ? new Date(darshanTime) : undefined,
      title,
      titleHindi,
      description,
      descriptionHindi,
      images,
      festival: festivalId || undefined,
      backgroundMusic: backgroundMusic ? JSON.parse(backgroundMusic) : undefined,
      tags: tags ? JSON.parse(tags) : [],
      isFeatured: isFeatured === 'true',
      uploadedBy: adminId,
      status: DarshanStatus.PUBLISHED,
    });

    // Get all users with FCM tokens for notification
    const users = await User.find({
      fcmToken: { $exists: true, $ne: null },
      notificationsEnabled: true,
    });

    const fcmTokens = users
      .map(u => u.fcmToken)
      .filter((t): t is string => typeof t === 'string' && t.length > 0);

    // Send notification to all users
    if (fcmTokens.length > 0) {
      await sendNewDarshanNotification(
        fcmTokens,
        title || `${darshanType} Darshan`,
        images.length,
        images[0]?.url
      );
    }

    res.status(201).json({
      success: true,
      message: 'Darshan uploaded successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get all darshan (Admin - including unpublished)
 * @route   GET /api/darshan/admin/all
 * @access  Private (Admin)
 */
export const getAllDarshanAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, type, fromDate, toDate } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (status) query.status = status;
    if (type) query.darshanType = type;
    if (fromDate || toDate) {
      query.darshanDate = {};
      if (fromDate) query.darshanDate.$gte = new Date(fromDate as string);
      if (toDate) query.darshanDate.$lte = new Date(toDate as string);
    }

    const darshan = await Darshan.find(query)
      .populate('festival', 'name festivalDate')
      .populate('uploadedBy', 'name email')
      .sort({ darshanDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Darshan.countDocuments(query);

    res.status(200).json({
      success: true,
      count: darshan.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update darshan (Admin)
 * @route   PUT /api/darshan/admin/:id
 * @access  Private (Admin)
 */
export const updateDarshan = async (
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
    if (!admin?.hasPermission('canUploadDarshan')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to update darshan',
      });
      return;
    }

    const darshan = await Darshan.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Darshan updated successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Delete darshan (Admin)
 * @route   DELETE /api/darshan/admin/:id
 * @access  Private (Admin)
 */
export const deleteDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;

    // Check admin permissions
    const admin = await Admin.findById(adminId);
    if (!admin?.hasPermission('canDeleteDarshan')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to delete darshan',
      });
      return;
    }

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    // Delete images from Cloudinary
    for (const image of darshan.images) {
      try {
        await deleteImageByUrl(image.url);
      } catch (error) {
        console.error('Error deleting image:', error);
      }
    }

    await darshan.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Darshan deleted successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Publish darshan (Admin)
 * @route   PUT /api/darshan/admin/:id/publish
 * @access  Private (Admin)
 */
export const publishDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    darshan.status = DarshanStatus.PUBLISHED;
    darshan.publishedAt = new Date();
    await darshan.save();

    res.status(200).json({
      success: true,
      message: 'Darshan published successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Unpublish darshan (Admin)
 * @route   PUT /api/darshan/admin/:id/unpublish
 * @access  Private (Admin)
 */
export const unpublishDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    darshan.status = DarshanStatus.DRAFT;
    await darshan.save();

    res.status(200).json({
      success: true,
      message: 'Darshan unpublished successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Archive darshan (Admin)
 * @route   PUT /api/darshan/admin/:id/archive
 * @access  Private (Admin)
 */
export const archiveDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    darshan.status = DarshanStatus.ARCHIVED;
    await darshan.save();

    res.status(200).json({
      success: true,
      message: 'Darshan archived successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Add image to darshan (Admin)
 * @route   POST /api/darshan/admin/:id/images
 * @access  Private (Admin)
 */
export const addImageToDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { caption, captionHindi } = req.body;

    const file = req.file;
    if (!file) {
      res.status(400).json({
        success: false,
        message: 'Image file is required',
      });
      return;
    }

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    // Upload to Cloudinary
    const result = await uploadImage(file.buffer, file.originalname, 'darshan');
    
    if (!result.success) {
      res.status(500).json({
        success: false,
        message: 'Failed to upload image',
      });
      return;
    }

    const newImage = {
      url: result.secureUrl,
      thumbnailUrl: result.secureUrl,
      caption: caption || '',
      captionHindi: captionHindi || '',
      order: darshan.images.length,
      width: 1920,
      height: 1080,
      fileSize: file.size,
      uploadedAt: new Date(),
    };

    darshan.images.push(newImage as any);
    await darshan.save();

    res.status(200).json({
      success: true,
      message: 'Image added successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Remove image from darshan (Admin)
 * @route   DELETE /api/darshan/admin/:id/images/:imageId
 * @access  Private (Admin)
 */
export const removeImageFromDarshan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id, imageId } = req.params;

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    // Find the image to delete
    const imageIndex = darshan.images.findIndex(
      (img: any) => img._id.toString() === imageId
    );

    if (imageIndex === -1) {
      res.status(404).json({
        success: false,
        message: 'Image not found',
      });
      return;
    }

    const imageToDelete = darshan.images[imageIndex];

    // Delete from Cloudinary
    try {
      await deleteImageByUrl(imageToDelete.url);
    } catch (error) {
      console.error('Error deleting image from Cloudinary:', error);
    }

    // Remove from array
    darshan.images.splice(imageIndex, 1);
    await darshan.save();

    res.status(200).json({
      success: true,
      message: 'Image removed successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Reorder darshan images (Admin)
 * @route   PUT /api/darshan/admin/:id/images/reorder
 * @access  Private (Admin)
 */
export const reorderImages = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { imageIds } = req.body; // Array of image IDs in new order

    if (!Array.isArray(imageIds)) {
      res.status(400).json({
        success: false,
        message: 'imageIds must be an array',
      });
      return;
    }

    const darshan = await Darshan.findById(id);

    if (!darshan) {
      res.status(404).json({
        success: false,
        message: 'Darshan not found',
      });
      return;
    }

    // Validate that all provided IDs exist in the darshan
    const existingImageIds = darshan.images.map((img: any) => img._id.toString());
    const allIdsValid = imageIds.every((imgId: string) => 
      existingImageIds.includes(imgId)
    );

    if (!allIdsValid) {
      res.status(400).json({
        success: false,
        message: 'Some image IDs are invalid',
      });
      return;
    }

    // Reorder images based on provided IDs
    const reorderedImages = imageIds.map((imgId: string) => {
      return darshan.images.find((img: any) => img._id.toString() === imgId);
    }).filter(Boolean);

    darshan.images = reorderedImages as any;
    
    // Update order field for each image
    darshan.images.forEach((img: any, index: number) => {
      img.order = index;
    });

    await darshan.save();

    res.status(200).json({
      success: true,
      message: 'Images reordered successfully',
      data: darshan,
    });
  } catch (error: any) {
    next(error);
  }
};