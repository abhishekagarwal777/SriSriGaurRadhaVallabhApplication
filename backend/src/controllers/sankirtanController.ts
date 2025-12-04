import { Request, Response, NextFunction } from 'express';
import SankirtanRequest, { RequestStatus, ProgramType, Priority } from '../models/SankirtanRequest';
import User from '../models/User';
import { notificationService } from '../services/notificationService';
import { smsService } from '../services/smsService';

/**
 * Sankirtan Controller
 * Handles home sankirtan program requests
 * 
 * User Functions:
 * - Submit request
 * - View own requests
 * - Update request details
 * - Cancel request
 * 
 * Admin Functions:
 * - View all requests
 * - Approve/reject requests
 * - Assign devotees
 * - Schedule programs
 * - Submit feedback
 */

// ==================== USER FUNCTIONS ====================

/**
 * @desc    Submit new sankirtan request
 * @route   POST /api/sankirtan/request
 * @access  Private (User)
 */
export const submitRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;

    const {
      programType,
      preferredDate,
      preferredTime,
      alternateDate,
      alternateTime,
      expectedAttendees,
      address,
      contactPerson,
      requirements,
      notes,
    } = req.body;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    // Create request
    const request = await SankirtanRequest.create({
      user: userId,
      programType,
      preferredDate,
      preferredTime,
      alternateDate,
      alternateTime,
      expectedAttendees,
      address,
      contactPerson: {
        name: contactPerson.name || user.fullName,
        mobileNumber: contactPerson.mobileNumber || user.mobileNumber,
        alternateNumber: contactPerson.alternateNumber,
        whatsappNumber: contactPerson.whatsappNumber,
      },
      requirements: {
        prasadam: requirements?.prasadam || false,
        audioSystem: requirements?.audioSystem || false,
        projector: requirements?.projector || false,
        other: requirements?.other || '',
      },
      notes,
    });

    // Populate user details
    await request.populate('user', 'fullName mobileNumber email');

    // Send confirmation SMS
    await smsService.sendSMS(
      user.mobileNumber,
      `Your sankirtan request ${request.referenceNumber} has been submitted. We will contact you soon. Hare Krishna! - ISKCON Bhopal`
    );

    // Send notification to admins
    await notificationService.sendTopicNotification(
      'admin-sankirtan',
      {
        title: 'New Sankirtan Request',
        body: `New ${programType} request from ${user.fullName}`,
      },
      {
        type: 'sankirtan_request',
        requestId: request._id.toString(),
      }
    );

    res.status(201).json({
      success: true,
      message: 'Sankirtan request submitted successfully',
      data: request,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get user's sankirtan requests
 * @route   GET /api/sankirtan/my-requests
 * @access  Private (User)
 */
export const getMyRequests = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { status, page = 1, limit = 10 } = req.query;

    const query: any = { user: userId };
    if (status) {
      query.status = status;
    }

    const requests = await SankirtanRequest.find(query)
      .populate('festival', 'name festivalDate')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await SankirtanRequest.countDocuments(query);

    res.status(200).json({
      success: true,
      count: requests.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: requests,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get single request details
 * @route   GET /api/sankirtan/requests/:id
 * @access  Private (User - own requests)
 */
export const getRequestDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const request = await SankirtanRequest.findById(id)
      .populate('user', 'fullName mobileNumber email')
      .populate('festival', 'name festivalDate')
      .populate('assignedDevotees.assignedBy', 'name')
      .populate('approvedBy', 'name')
      .populate('scheduledBy', 'name');

    if (!request) {
      res.status(404).json({
        success: false,
        message: 'Request not found',
      });
      return;
    }

    // Check if user owns this request (unless admin)
    if (request.user._id.toString() !== userId && req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Not authorized to view this request',
      });
      return;
    }

    // Get timeline history
    const timeline = request.getTimelineHistory();

    res.status(200).json({
      success: true,
      data: {
        request,
        timeline,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update request details (before approval)
 * @route   PUT /api/sankirtan/requests/:id
 * @access  Private (User - own requests)
 */
export const updateRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const request = await SankirtanRequest.findById(id);

    if (!request) {
      res.status(404).json({
        success: false,
        message: 'Request not found',
      });
      return;
    }

    // Check ownership
    if (request.user.toString() !== userId) {
      res.status(403).json({
        success: false,
        message: 'Not authorized to update this request',
      });
      return;
    }

    // Can only update if pending or reviewed
    if (![RequestStatus.PENDING, RequestStatus.REVIEWED].includes(request.status)) {
      res.status(400).json({
        success: false,
        message: 'Cannot update request in current status',
      });
      return;
    }

    const {
      preferredDate,
      preferredTime,
      alternateDate,
      alternateTime,
      expectedAttendees,
      address,
      contactPerson,
      requirements,
      notes,
    } = req.body;

    // Update fields
    if (preferredDate) request.preferredDate = preferredDate;
    if (preferredTime) request.preferredTime = preferredTime;
    if (alternateDate) request.alternateDate = alternateDate;
    if (alternateTime) request.alternateTime = alternateTime;
    if (expectedAttendees) request.expectedAttendees = expectedAttendees;
    if (address) request.address = { ...request.address, ...address };
    if (contactPerson) request.contactPerson = { ...request.contactPerson, ...contactPerson };
    if (requirements) request.requirements = { ...request.requirements, ...requirements };
    if (notes) request.notes = notes;

    await request.save();

    res.status(200).json({
      success: true,
      message: 'Request updated successfully',
      data: request,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Cancel sankirtan request
 * @route   PUT /api/sankirtan/requests/:id/cancel
 * @access  Private (User - own requests)
 */
export const cancelRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { reason } = req.body;

    const request = await SankirtanRequest.findById(id);

    if (!request) {
      res.status(404).json({
        success: false,
        message: 'Request not found',
      });
      return;
    }

    // Check ownership
    if (request.user.toString() !== userId) {
      res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this request',
      });
      return;
    }

    await request.cancel(reason, 'user');

    // Notify admins
    await notificationService.sendTopicNotification(
      'admin-sankirtan',
      {
        title: 'Sankirtan Request Cancelled',
        body: `Request ${request.referenceNumber} cancelled by user`,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Request cancelled successfully',
      data: request,
    });
  } catch (error: any) {
    next(error);
  }
};

// ==================== ADMIN FUNCTIONS ====================

/**
 * @desc    Get all sankirtan requests (Admin)
 * @route   GET /api/sankirtan/admin/requests
 * @access  Private (Admin)
 */
export const getAllRequests = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      status,
      programType,
      priority,
      fromDate,
      toDate,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    const query: any = {};

    if (status) query.status = status;
    if (programType) query.programType = programType;
    if (priority) query.priority = priority;
    if (fromDate || toDate) {
      query.preferredDate = {};
      if (fromDate) query.preferredDate.$gte = new Date(fromDate as string);
      if (toDate) query.preferredDate.$lte = new Date(toDate as string);
    }
    if (search) {
      query.$or = [
        { referenceNumber: { $regex: search, $options: 'i' } },
        { 'contactPerson.name': { $regex: search, $options: 'i' } },
        { 'contactPerson.mobileNumber': { $regex: search, $options: 'i' } },
      ];
    }

    const requests = await SankirtanRequest.find(query)
      .populate('user', 'fullName mobileNumber email')
      .populate('festival', 'name festivalDate')
      .populate('assignedDevotees.assignedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await SankirtanRequest.countDocuments(query);

    res.status(200).json({
      success: true,
      count: requests.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: requests,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Approve/Reject request (Admin)
 * @route   PUT /api/sankirtan/admin/requests/:id/review
 * @access  Private (Admin)
 */
export const reviewRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    const { approved, rejectionReason, notes } = req.body;

    const request = await SankirtanRequest.findById(id).populate('user', 'fullName mobileNumber');

    if (!request) {
      res.status(404).json({
        success: false,
        message: 'Request not found',
      });
      return;
    }

    if (approved) {
      await request.approve(adminId, notes);
      
      // Send approval SMS
      await smsService.sendSMS(
        (request.user as any).mobileNumber,
        `Your sankirtan request ${request.referenceNumber} has been approved. We will assign devotees soon. Hare Krishna!`
      );
    } else {
      await request.reject(adminId, rejectionReason);
      
      // Send rejection SMS
      await smsService.sendSMS(
        (request.user as any).mobileNumber,
        `Your sankirtan request ${request.referenceNumber} could not be approved. Reason: ${rejectionReason}. Please contact temple for details.`
      );
    }

    res.status(200).json({
      success: true,
      message: `Request ${approved ? 'approved' : 'rejected'} successfully`,
      data: request,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Assign devotees to request (Admin)
 * @route   PUT /api/sankirtan/admin/requests/:id/assign
 * @access  Private (Admin)
 */
export const assignDevotees = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    const { devotees } = req.body; // Array of { name, mobileNumber, role }

    const request = await SankirtanRequest.findById(id).populate('user', 'fullName mobileNumber');

    if (!request) {
      res.status(404).json({
        success: false,
        message: 'Request not found',
      });
      return;
    }

    await request.assignDevotees(devotees, adminId);

    // Send SMS to user
    await smsService.sendSMS(
      (request.user as any).mobileNumber,
      `Devotees assigned for your sankirtan request ${request.referenceNumber}. They will contact you soon.`
    );

    // Send SMS to each devotee
    for (const devotee of devotees) {
      await smsService.sendSMS(
        devotee.mobileNumber,
        `You are assigned for ${request.programType} on ${request.confirmedDate}. Contact: ${(request.user as any).fullName} - ${(request.user as any).mobileNumber}`
      );
    }

    res.status(200).json({
      success: true,
      message: 'Devotees assigned successfully',
      data: request,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Schedule confirmed date (Admin)
 * @route   PUT /api/sankirtan/admin/requests/:id/schedule
 * @access  Private (Admin)
 */
export const scheduleProgram = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    const { confirmedDate, confirmedTime, notes } = req.body;

    const request = await SankirtanRequest.findById(id).populate('user', 'fullName mobileNumber');

    if (!request) {
      res.status(404).json({
        success: false,
        message: 'Request not found',
      });
      return;
    }

    await request.schedule(confirmedDate, confirmedTime, adminId, notes);

    // Send confirmation SMS
    await smsService.sendSMS(
      (request.user as any).mobileNumber,
      `Your sankirtan program is scheduled on ${new Date(confirmedDate).toLocaleDateString()} at ${confirmedTime}. Ref: ${request.referenceNumber}`
    );

    res.status(200).json({
      success: true,
      message: 'Program scheduled successfully',
      data: request,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Submit program feedback (Admin)
 * @route   PUT /api/sankirtan/admin/requests/:id/feedback
 * @access  Private (Admin)
 */
export const submitFeedback = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    const feedback = req.body;

    const request = await SankirtanRequest.findById(id);

    if (!request) {
      res.status(404).json({
        success: false,
        message: 'Request not found',
      });
      return;
    }

    await request.submitFeedback(feedback, adminId);

    res.status(200).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: request,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get sankirtan statistics (Admin)
 * @route   GET /api/sankirtan/admin/statistics
 * @access  Private (Admin)
 */
export const getStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await SankirtanRequest.getStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get pending requests count (Admin)
 * @route   GET /api/sankirtan/admin/pending-count
 * @access  Private (Admin)
 */
export const getPendingCount = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const count = await SankirtanRequest.getPendingCount();

    res.status(200).json({
      success: true,
      data: { pendingCount: count },
    });
  } catch (error: any) {
    next(error);
  }
};