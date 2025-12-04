import { Request, Response, NextFunction } from 'express';
import Event, { EventType, EventStatus, RecurrencePattern } from '../models/Event';
import User from '../models/User';
import Admin from '../models/Admin';
import notificationService from '../services/notificationService';
import smsService from '../services/smsService';

/**
 * Event Controller
 * Handles temple events and programs
 * 
 * User Functions:
 * - Browse events
 * - Register for events
 * - View event details
 * - Cancel registration
 * 
 * Admin Functions:
 * - Create/update/delete events
 * - Manage registrations
 * - Track attendance
 */

// ==================== USER FUNCTIONS ====================

/**
 * @desc    Get all events
 * @route   GET /api/events
 * @access  Public
 */
export const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      type,
      status,
      fromDate,
      toDate,
      featured,
      search,
      page = 1,
      limit = 20,
      sort = 'startDate',
    } = req.query;

    const query: any = {};

    // Filters
    if (type) query.eventType = type;
    if (status) query.status = status;
    if (featured === 'true') query.isFeatured = true;
    
    if (fromDate || toDate) {
      query.startDate = {};
      if (fromDate) query.startDate.$gte = new Date(fromDate as string);
      if (toDate) query.startDate.$lte = new Date(toDate as string);
    }

    // Search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { titleHindi: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const events = await Event.find(query)
      .populate('createdBy', 'name email')
      .sort(sort as string)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Event.countDocuments(query);

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get upcoming events
 * @route   GET /api/events/upcoming
 * @access  Public
 */
export const getUpcomingEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 20 } = req.query;

    const events = await Event.getUpcoming(Number(limit));

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};


/**
 * @desc    Get today's events
 * @route   GET /api/events/today
 * @access  Public
 */
export const getTodaysEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const events = await Event.getTodaysEvents();

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get events by type
 * @route   GET /api/events/type/:type
 * @access  Public
 */
export const getEventsByType = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 20 } = req.query;

    if (!Object.values(EventType).includes(type as EventType)) {
      res.status(400).json({
        success: false,
        message: 'Invalid event type',
      });
      return;
    }

    const events = await Event.getByType(
      type as EventType,
      Number(page),
      Number(limit)
    );

    const total = await Event.countDocuments({ eventType: type });

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get featured events
 * @route   GET /api/events/featured
 * @access  Public
 */
export const getFeaturedEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 5 } = req.query;

    const events = await Event.getFeatured(Number(limit));

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get monthly calendar
 * @route   GET /api/events/calendar/:year/:month
 * @access  Public
 */
export const getMonthlyCalendar = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { year, month } = req.params;

    const events = await Event.getCalendar(Number(year), Number(month));

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get event by slug
 * @route   GET /api/events/slug/:slug
 * @access  Public
 */
export const getEventBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;

    const event = await Event.getBySlug(slug);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    // Increment view count
    await event.incrementViews();

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get single event by ID
 * @route   GET /api/events/:id
 * @access  Public
 */
export const getEventById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id)
      .populate('createdBy', 'name email')
      .populate('registrations.user', 'fullName mobileNumber email');

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    // Increment view count
    await event.incrementViews();

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Search events
 * @route   GET /api/events/search
 * @access  Public
 */
export const searchEvents = async (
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

    const events = await Event.search(
      q as string,
      Number(page),
      Number(limit)
    );

    const total = await Event.countDocuments({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { titleHindi: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
      ],
    });

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get recurring events
 * @route   GET /api/events/recurring
 * @access  Public
 */
export const getRecurringEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const events = await Event.getRecurring(Number(page), Number(limit));

    const total = await Event.countDocuments({
      recurrencePattern: { $ne: RecurrencePattern.NONE },
    });

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get events with registration open
 * @route   GET /api/events/registration-open
 * @access  Public
 */
export const getEventsWithRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const events = await Event.getWithRegistration(Number(page), Number(limit));

    const total = await Event.countDocuments({
      'registrationSettings.isRegistrationRequired': true,
      'registrationSettings.isRegistrationOpen': true,
    });

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Register for event
 * @route   POST /api/events/:id/register
 * @access  Private (User)
 */
export const registerForEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { notes, attendees } = req.body;

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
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

    // Check if can register
    if (!event.canRegister()) {
      res.status(400).json({
        success: false,
        message: 'Registration is closed for this event',
      });
      return;
    }

    // Check if already registered
    const alreadyRegistered = event.registrations?.some(
      (reg) => reg.user.toString() === userId
    );

    if (alreadyRegistered) {
      res.status(400).json({
        success: false,
        message: 'You are already registered for this event',
      });
      return;
    }

    // Check capacity
    if (!event.hasCapacity()) {
      res.status(400).json({
        success: false,
        message: 'Event is full. No more registrations available.',
      });
      return;
    }

    // Register user
    await event.incrementRegistration();

    event.registrations = event.registrations || [];
    event.registrations.push({
      user: userId,
      registeredAt: new Date(),
      status: 'confirmed',
      notes,
      numberOfAttendees: attendees || 1,
    });

    await event.save();

    // Send confirmation SMS
    await smsService.sendSMS(
      user.mobileNumber,
      `You are registered for ${event.title} on ${event.startDate.toLocaleDateString()}. Venue: ${event.location?.venueName || 'ISKCON Bhopal'}. Hare Krishna!`
    );

    // Send notification
    await notificationService.sendNotification(
      user.fcmToken || '',
      {
        title: 'Event Registration Confirmed',
        body: `You are registered for ${event.title}`,
      },
      {
        type: 'event_registration',
        eventId: event._id.toString(),
      }
    );

    res.status(200).json({
      success: true,
      message: 'Successfully registered for event',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Cancel event registration
 * @route   DELETE /api/events/:id/register
 * @access  Private (User)
 */
export const cancelRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    // Check if registered
    const registrationIndex = event.registrations?.findIndex(
      (reg) => reg.user.toString() === userId
    );

    if (registrationIndex === -1 || registrationIndex === undefined) {
      res.status(400).json({
        success: false,
        message: 'You are not registered for this event',
      });
      return;
    }

    // Remove registration
    event.registrations?.splice(registrationIndex, 1);
    await event.decrementRegistration();
    await event.save();

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get user's registered events
 * @route   GET /api/events/my-registrations
 * @access  Private (User)
 */
export const getMyRegistrations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { page = 1, limit = 20 } = req.query;

    const events = await Event.find({
      'registrations.user': userId,
    })
      .sort({ startDate: 1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Event.countDocuments({
      'registrations.user': userId,
    });

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: events,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Track event share
 * @route   POST /api/events/:id/share
 * @access  Private
 */
export const trackShare = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    await event.incrementShares();

    res.status(200).json({
      success: true,
      message: 'Share tracked successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get event statistics
 * @route   GET /api/events/statistics/overview
 * @access  Public
 */
export const getEventStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await Event.getStats();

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
 * @desc    Create new event (Admin)
 * @route   POST /api/events/admin
 * @access  Private (Admin)
 */
export const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = req.user?.id;
    const eventData = req.body;

    // Check admin permissions
    const admin = await Admin.findById(adminId);
    if (!admin?.hasPermission('canManageEvents')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to create events',
      });
      return;
    }

    const event = await Event.create({
      ...eventData,
      createdBy: adminId,
    });

    // Send notification to all users about new event
    if (event.isFeatured) {
      await notificationService.sendTopicNotification(
        'all-devotees',
        {
          title: 'New Event Announced',
          body: `${event.title} - ${event.startDate.toLocaleDateString()}`,
        },
        {
          type: 'event',
          eventId: event._id.toString(),
        }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update event (Admin)
 * @route   PUT /api/events/admin/:id
 * @access  Private (Admin)
 */
export const updateEvent = async (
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
    if (!admin?.hasPermission('canManageEvents')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to update events',
      });
      return;
    }

    const event = await Event.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    // Notify registered users about changes
    if (event.registrations && event.registrations.length > 0) {
      for (const registration of event.registrations) {
        const user = await User.findById(registration.user);
        if (user && user.fcmToken) {
          await notificationService.sendNotification(
            user.fcmToken,
            {
              title: 'Event Updated',
              body: `${event.title} has been updated. Please check details.`,
            },
            {
              type: 'event_update',
              eventId: event._id.toString(),
            }
          );
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Delete event (Admin)
 * @route   DELETE /api/events/admin/:id
 * @access  Private (Admin)
 */
export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;

    // Check admin permissions
    const admin = await Admin.findById(adminId);
    if (!admin?.hasPermission('canManageEvents')) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to delete events',
      });
      return;
    }

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    // Notify registered users about cancellation
    if (event.registrations && event.registrations.length > 0) {
      for (const registration of event.registrations) {
        const user = await User.findById(registration.user);
        if (user) {
          await smsService.sendSMS(
            user.mobileNumber,
            `Event "${event.title}" scheduled on ${event.startDate.toLocaleDateString()} has been cancelled. We apologize for the inconvenience. - ISKCON Bhopal`
          );
        }
      }
    }

    await event.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Cancel event (Admin)
 * @route   PUT /api/events/admin/:id/cancel
 * @access  Private (Admin)
 */
export const cancelEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    await event.cancel(reason);

    // Notify all registered users
    if (event.registrations && event.registrations.length > 0) {
      for (const registration of event.registrations) {
        const user = await User.findById(registration.user);
        if (user) {
          await smsService.sendSMS(
            user.mobileNumber,
            `Event "${event.title}" has been cancelled. Reason: ${reason}. We apologize for the inconvenience.`
          );
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Event cancelled successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Reschedule event (Admin)
 * @route   PUT /api/events/admin/:id/reschedule
 * @access  Private (Admin)
 */
export const rescheduleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { newStartDate, newEndDate, reason } = req.body;

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    await event.reschedule(new Date(newStartDate), new Date(newEndDate), reason);

    // Notify all registered users
    if (event.registrations && event.registrations.length > 0) {
      for (const registration of event.registrations) {
        const user = await User.findById(registration.user);
        if (user) {
          await smsService.sendSMS(
            user.mobileNumber,
            `Event "${event.title}" has been rescheduled to ${new Date(newStartDate).toLocaleDateString()}. ${reason || ''}`
          );
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Event rescheduled successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Mark attendance (Admin)
 * @route   PUT /api/events/admin/:id/attendance
 * @access  Private (Admin)
 */
export const markAttendance = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    await event.incrementAttendance();

    // Update user's registration status
    const registration = event.registrations?.find(
      (reg) => reg.user.toString() === userId
    );

    if (registration) {
      registration.attended = true;
      registration.attendedAt = new Date();
      await event.save();
    }

    res.status(200).json({
      success: true,
      message: 'Attendance marked successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get event registrations (Admin)
 * @route   GET /api/events/admin/:id/registrations
 * @access  Private (Admin)
 */
export const getEventRegistrations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id)
      .populate('registrations.user', 'fullName mobileNumber email');

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      count: event.registrations?.length || 0,
      data: event.registrations,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Toggle featured status (Admin)
 * @route   PUT /api/events/admin/:id/featured
 * @access  Private (Admin)
 */
export const toggleFeatured = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: 'Event not found',
      });
      return;
    }

    event.isFeatured = !event.isFeatured;
    await event.save();

    res.status(200).json({
      success: true,
      message: `Event ${event.isFeatured ? 'marked as' : 'removed from'} featured`,
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
};