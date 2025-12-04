import { initializeApp, cert, ServiceAccount } from 'firebase-admin/app';
import { getMessaging, Message, MulticastMessage } from 'firebase-admin/messaging';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Notification Service
 * Handle push notifications using Firebase Cloud Messaging (FCM)
 */

// Initialize Firebase Admin (if not already initialized)
let messaging: any;

try {
  // Path to Firebase service account key
  const serviceAccountPath = path.join(
    __dirname,
    '../../config/firebase-service-account.json'
  );

  // Check if service account file exists
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = require(serviceAccountPath) as ServiceAccount;

    // Initialize Firebase app for notifications
    const app = initializeApp({
      credential: cert(serviceAccount),
    }, 'notifications');

    messaging = getMessaging(app);
    console.log('✅ Firebase Cloud Messaging initialized successfully');
  } else {
    console.warn('⚠️ Firebase service account file not found. Push notifications will be disabled.');
  }
} catch (error: any) {
  // Firebase might already be initialized for storage
  try {
    messaging = getMessaging();
    console.log('✅ Firebase Cloud Messaging initialized (existing instance)');
  } catch (e: any) {
    console.error('❌ Error initializing FCM:', error.message);
  }
}

interface NotificationPayload {
  title: string;
  body: string;
  imageUrl?: string;
  data?: { [key: string]: string };
}

interface NotificationResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

interface BulkNotificationResponse {
  success: boolean;
  successCount: number;
  failureCount: number;
  errors?: string[];
}

/**
 * @desc    Send notification to single device
 * @param   fcmToken - Device FCM token
 * @param   payload - Notification payload
 * @returns Promise<NotificationResponse>
 */
export const sendNotification = async (
  fcmToken: string,
  payload: NotificationPayload
): Promise<NotificationResponse> => {
  try {
    if (!messaging) {
      console.warn('FCM not initialized. Notification not sent.');
      return {
        success: false,
        error: 'FCM not initialized',
      };
    }

    if (!fcmToken) {
      throw new Error('FCM token is required');
    }

    const message: Message = {
      token: fcmToken,
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.imageUrl,
      },
      data: payload.data || {},
      android: {
        notification: {
          sound: 'default',
          priority: 'high',
          channelId: 'iskcon_notifications',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    const response = await messaging.send(message);

    console.log(`✅ Notification sent successfully to token: ${fcmToken.substring(0, 10)}...`);

    return {
      success: true,
      messageId: response,
    };
  } catch (error: any) {
    console.error('❌ Error sending notification:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Send notification to multiple devices
 * @param   fcmTokens - Array of FCM tokens
 * @param   payload - Notification payload
 * @returns Promise<BulkNotificationResponse>
 */
export const sendBulkNotifications = async (
  fcmTokens: string[],
  payload: NotificationPayload
): Promise<BulkNotificationResponse> => {
  try {
    if (!messaging) {
      console.warn('FCM not initialized. Notifications not sent.');
      return {
        success: false,
        successCount: 0,
        failureCount: fcmTokens.length,
        errors: ['FCM not initialized'],
      };
    }

    if (!fcmTokens || fcmTokens.length === 0) {
      throw new Error('At least one FCM token is required');
    }

    // Filter out invalid tokens
    const validTokens = fcmTokens.filter((token): token is string => !!token && token.length > 0);

    if (validTokens.length === 0) {
      throw new Error('No valid FCM tokens provided');
    }

    const message: MulticastMessage = {
      tokens: validTokens,
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.imageUrl,
      },
      data: payload.data || {},
      android: {
        notification: {
          sound: 'default',
          priority: 'high',
          channelId: 'iskcon_notifications',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    const response = await messaging.sendEachForMulticast(message);

    console.log(`✅ Sent ${response.successCount}/${validTokens.length} notifications`);

    if (response.failureCount > 0) {
      const errors: string[] = response.responses
        .map((resp: { success: boolean; error?: { message: string } }, idx: number) => {
          if (!resp.success) {
            return `Token ${idx}: ${resp.error?.message}`;
          }
          return null;
        })
        .filter((err: string | null): err is string => err !== null);

      console.warn(`⚠️ Failed to send ${response.failureCount} notifications:`, errors);
    }

    return {
      success: response.successCount > 0,
      successCount: response.successCount,
      failureCount: response.failureCount,
      errors: response.failureCount > 0 ? ['Some notifications failed'] : undefined,
    };
  } catch (error: any) {
    console.error('❌ Error sending bulk notifications:', error.message);
    return {
      success: false,
      successCount: 0,
      failureCount: fcmTokens.length,
      errors: [error.message],
    };
  }
};

/**
 * @desc    Send notification to topic subscribers
 * @param   topic - Topic name
 * @param   payload - Notification payload
 * @returns Promise<NotificationResponse>
 */
export const sendTopicNotification = async (
  topic: string,
  payload: NotificationPayload
): Promise<NotificationResponse> => {
  try {
    if (!messaging) {
      console.warn('FCM not initialized. Notification not sent.');
      return {
        success: false,
        error: 'FCM not initialized',
      };
    }

    const message: Message = {
      topic: topic,
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.imageUrl,
      },
      data: payload.data || {},
      android: {
        notification: {
          sound: 'default',
          priority: 'high',
          channelId: 'iskcon_notifications',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    const response = await messaging.send(message);

    console.log(`✅ Topic notification sent to: ${topic}`);

    return {
      success: true,
      messageId: response,
    };
  } catch (error: any) {
    console.error('❌ Error sending topic notification:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Send new darshan notification
 * @param   fcmTokens - Array of user FCM tokens
 * @param   darshanType - Type of darshan (Mangala, Sringar, etc.)
 * @param   imageCount - Number of images
 * @param   imageUrl - First darshan image URL
 * @returns Promise<BulkNotificationResponse>
 */
export const sendNewDarshanNotification = async (
  fcmTokens: string[],
  darshanType: string,
  imageCount: number,
  imageUrl?: string
): Promise<BulkNotificationResponse> => {
  const payload: NotificationPayload = {
    title: '🕉️ New Darshan Uploaded!',
    body: `${darshanType} darshan with ${imageCount} beautiful photos is now available. Have darshan now!`,
    imageUrl: imageUrl,
    data: {
      type: 'darshan',
      darshanType: darshanType,
      action: 'view_darshan',
    },
  };

  return sendBulkNotifications(fcmTokens, payload);
};

/**
 * @desc    Send new lecture notification
 * @param   fcmTokens - Array of user FCM tokens
 * @param   lectureTitle - Lecture title
 * @param   speaker - Speaker name
 * @param   thumbnailUrl - Video thumbnail URL
 * @returns Promise<BulkNotificationResponse>
 */
export const sendNewLectureNotification = async (
  fcmTokens: string[],
  lectureTitle: string,
  speaker: string,
  thumbnailUrl?: string
): Promise<BulkNotificationResponse> => {
  const payload: NotificationPayload = {
    title: '🎬 New Lecture Available!',
    body: `${speaker} - ${lectureTitle}. Watch now!`,
    imageUrl: thumbnailUrl,
    data: {
      type: 'lecture',
      action: 'view_lecture',
    },
  };

  return sendBulkNotifications(fcmTokens, payload);
};

/**
 * @desc    Send event reminder notification
 * @param   fcmToken - User FCM token
 * @param   eventName - Event name
 * @param   eventTime - Event time
 * @returns Promise<NotificationResponse>
 */
export const sendEventReminderNotification = async (
  fcmToken: string,
  eventName: string,
  eventTime: string
): Promise<NotificationResponse> => {
  const payload: NotificationPayload = {
    title: '⏰ Event Reminder',
    body: `${eventName} starts at ${eventTime}. Don't miss it!`,
    data: {
      type: 'event',
      action: 'view_event',
    },
  };

  return sendNotification(fcmToken, payload);
};

/**
 * @desc    Send sankirtan request update notification
 * @param   fcmToken - User FCM token
 * @param   status - Request status
 * @param   referenceNumber - Request reference number
 * @returns Promise<NotificationResponse>
 */
export const sendSankirtanUpdateNotification = async (
  fcmToken: string,
  status: string,
  referenceNumber: string
): Promise<NotificationResponse> => {
  let title = '🏠 Sankirtan Request Update';
  let body = '';

  switch (status) {
    case 'approved':
      body = `Your sankirtan request ${referenceNumber} has been approved! We will contact you soon.`;
      break;
    case 'assigned':
      body = `Devotees have been assigned for your sankirtan request ${referenceNumber}.`;
      break;
    case 'scheduled':
      body = `Your sankirtan program ${referenceNumber} is confirmed!`;
      break;
    case 'rejected':
      body = `Your sankirtan request ${referenceNumber} could not be approved. Please contact us for details.`;
      break;
    default:
      body = `Update on your sankirtan request ${referenceNumber}. Check the app for details.`;
  }

  const payload: NotificationPayload = {
    title: title,
    body: body,
    data: {
      type: 'sankirtan',
      status: status,
      referenceNumber: referenceNumber,
      action: 'view_sankirtan_request',
    },
  };

  return sendNotification(fcmToken, payload);
};

/**
 * @desc    Send coupon generation success notification
 * @param   fcmToken - User FCM token
 * @param   couponCode - Coupon code
 * @param   festivalName - Festival name
 * @returns Promise<NotificationResponse>
 */
export const sendCouponGeneratedNotification = async (
  fcmToken: string,
  couponCode: string,
  festivalName: string
): Promise<NotificationResponse> => {
  const payload: NotificationPayload = {
    title: '🎫 Prasadam Coupon Generated!',
    body: `Your coupon ${couponCode} for ${festivalName} is ready. Show it at the prasadam counter.`,
    data: {
      type: 'coupon',
      couponCode: couponCode,
      festivalName: festivalName,
      action: 'view_coupon',
    },
  };

  return sendNotification(fcmToken, payload);
};

/**
 * @desc    Send festival announcement notification
 * @param   topic - Topic name (e.g., 'all_users')
 * @param   festivalName - Festival name
 * @param   date - Festival date
 * @param   imageUrl - Festival banner image
 * @returns Promise<NotificationResponse>
 */
export const sendFestivalAnnouncementNotification = async (
  topic: string,
  festivalName: string,
  date: string,
  imageUrl?: string
): Promise<NotificationResponse> => {
  const payload: NotificationPayload = {
    title: `🎊 ${festivalName} Celebration!`,
    body: `Join us on ${date} for ${festivalName} celebrations at ISKCON Bhopal. Register now!`,
    imageUrl: imageUrl,
    data: {
      type: 'festival',
      festivalName: festivalName,
      action: 'view_festival',
    },
  };

  return sendTopicNotification(topic, payload);
};

/**
 * @desc    Send daily verse notification
 * @param   topic - Topic name
 * @param   verseText - Bhagavad Gita verse
 * @param   verseId - Verse ID (e.g., BG_2.47)
 * @returns Promise<NotificationResponse>
 */
export const sendDailyVerseNotification = async (
  topic: string,
  verseText: string,
  verseId: string
): Promise<NotificationResponse> => {
  const payload: NotificationPayload = {
    title: '📖 Verse of the Day',
    body: verseText,
    data: {
      type: 'verse',
      verseId: verseId,
      action: 'view_verse',
    },
  };

  return sendTopicNotification(topic, payload);
};

/**
 * @desc    Subscribe user to topic
 * @param   fcmToken - User FCM token
 * @param   topic - Topic name
 * @returns Promise<boolean>
 */
export const subscribeToTopic = async (
  fcmToken: string,
  topic: string
): Promise<boolean> => {
  try {
    if (!messaging) {
      console.warn('FCM not initialized');
      return false;
    }

    await messaging.subscribeToTopic(fcmToken, topic);
    console.log(`✅ Subscribed to topic: ${topic}`);
    return true;
  } catch (error: any) {
    console.error('❌ Error subscribing to topic:', error.message);
    return false;
  }
};

/**
 * @desc    Unsubscribe user from topic
 * @param   fcmToken - User FCM token
 * @param   topic - Topic name
 * @returns Promise<boolean>
 */
export const unsubscribeFromTopic = async (
  fcmToken: string,
  topic: string
): Promise<boolean> => {
  try {
    if (!messaging) {
      console.warn('FCM not initialized');
      return false;
    }

    await messaging.unsubscribeFromTopic(fcmToken, topic);
    console.log(`✅ Unsubscribed from topic: ${topic}`);
    return true;
  } catch (error: any) {
    console.error('❌ Error unsubscribing from topic:', error.message);
    return false;
  }
};

/**
 * @desc    Check if FCM is configured
 * @returns boolean
 */
export const isFCMConfigured = (): boolean => {
  return !!messaging;
};

export default {
  sendNotification,
  sendBulkNotifications,
  sendTopicNotification,
  sendNewDarshanNotification,
  sendNewLectureNotification,
  sendEventReminderNotification,
  sendSankirtanUpdateNotification,
  sendCouponGeneratedNotification,
  sendFestivalAnnouncementNotification,
  sendDailyVerseNotification,
  subscribeToTopic,
  unsubscribeFromTopic,
  isFCMConfigured,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Send notification to single user:
 *    import { sendNotification } from '../services/notificationService';
 *    
 *    await sendNotification(user.fcmToken, {
 *      title: 'Welcome!',
 *      body: 'Thanks for joining ISKCON Bhopal',
 *      data: { type: 'welcome' }
 *    });
 * 
 * 2. Send bulk notifications:
 *    import { sendBulkNotifications } from '../services/notificationService';
 *    
 *    const tokens = users.map(u => u.fcmToken).filter(t => t);
 *    await sendBulkNotifications(tokens, {
 *      title: 'New Feature!',
 *      body: 'Check out our new darshan gallery'
 *    });
 * 
 * 3. Send new darshan notification:
 *    import { sendNewDarshanNotification } from '../services/notificationService';
 *    
 *    const users = await User.find({ notificationsEnabled: true });
 *    const tokens = users.map(u => u.fcmToken).filter(t => t);
 *    
 *    await sendNewDarshanNotification(
 *      tokens,
 *      'Mangala Arati',
 *      12,
 *      firstImageUrl
 *    );
 * 
 * 4. Send event reminder:
 *    import { sendEventReminderNotification } from '../services/notificationService';
 *    
 *    await sendEventReminderNotification(
 *      user.fcmToken,
 *      'Sunday Satsang',
 *      '6:00 PM'
 *    );
 * 
 * 5. Send sankirtan update:
 *    import { sendSankirtanUpdateNotification } from '../services/notificationService';
 *    
 *    await sendSankirtanUpdateNotification(
 *      user.fcmToken,
 *      'approved',
 *      'SK-ABC123-XYZ'
 *    );
 * 
 * 6. Send topic notification (all users):
 *    import { sendFestivalAnnouncementNotification } from '../services/notificationService';
 *    
 *    await sendFestivalAnnouncementNotification(
 *      'all_users',
 *      'Janmashtami',
 *      '26 Aug 2025',
 *      bannerImageUrl
 *    );
 * 
 * 7. Subscribe user to topic:
 *    import { subscribeToTopic } from '../services/notificationService';
 *    
 *    await subscribeToTopic(user.fcmToken, 'all_users');
 *    await subscribeToTopic(user.fcmToken, 'daily_verse');
 * 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Firebase Project Setup:
 *    - Already done if you have firebase-service-account.json
 *    - Same project used for Cloud Messaging
 * 
 * 2. Enable Cloud Messaging:
 *    - Go to Firebase Console
 *    - Select your project
 *    - Go to Cloud Messaging
 *    - No additional setup needed (auto-enabled)
 * 
 * 3. Frontend Setup (React Native/Flutter):
 *    - Install FCM package
 *    - Request notification permissions
 *    - Get FCM token
 *    - Send token to backend (save in User model)
 * 
 * 4. No additional .env needed:
 *    - Uses same firebase-service-account.json
 *    - Path: backend/src/config/firebase-service-account.json
 * 
 * 
 * NOTIFICATION CHANNELS:
 * 
 * Android notification channel (configure in frontend):
 * {
 *   id: 'iskcon_notifications',
 *   name: 'ISKCON Notifications',
 *   description: 'Notifications from ISKCON Bhopal',
 *   importance: 'high'
 * }
 * 
 * 
 * TOPICS:
 * 
 * Common topics to use:
 * - 'all_users' - All app users
 * - 'daily_verse' - Daily Bhagavad Gita verse
 * - 'new_darshan' - New darshan uploads
 * - 'events' - Event announcements
 * - 'festivals' - Festival announcements
 * 
 * 
 * NOTIFICATION DATA:
 * 
 * Always include:
 * - type: Notification type (darshan, event, coupon, etc.)
 * - action: Deep link action (view_darshan, view_event, etc.)
 * - Additional context data
 * 
 * Frontend uses this to navigate to correct screen.
 * 
 * 
 * ERROR HANDLING:
 * 
 * All functions return proper error responses:
 * - sendNotification: { success, messageId?, error? }
 * - sendBulkNotifications: { success, successCount, failureCount, errors? }
 * 
 * Invalid tokens are automatically filtered out.
 * Failed notifications don't break the application.
 * 
 * 
 * BEST PRACTICES:
 * 
 * ✅ Always check if user has fcmToken before sending
 * ✅ Respect user's notificationsEnabled preference
 * ✅ Use topics for broadcast messages
 * ✅ Include relevant images in notifications
 * ✅ Keep notification text concise (< 100 chars)
 * ✅ Always include action data for deep linking
 * ❌ Don't send too many notifications (spam)
 * ❌ Don't send notifications to users who disabled them
 * 
 * 
 * NOTIFICATION TYPES BY USE CASE:
 * 
 * 1. New Content:
 *    - New darshan uploaded
 *    - New lecture available
 *    - New book added
 * 
 * 2. User Actions:
 *    - Coupon generated
 *    - Event registration confirmed
 *    - Sankirtan request approved
 * 
 * 3. Reminders:
 *    - Event starting soon
 *    - Ekadashi tomorrow
 *    - Festival upcoming
 * 
 * 4. Daily/Periodic:
 *    - Verse of the day
 *    - Daily quote
 *    - Weekly summary
 * 
 * 
 * TESTING:
 * 
 * Test with a single token first:
 * import { sendNotification } from '../services/notificationService';
 * 
 * const testToken = 'your_test_fcm_token';
 * const result = await sendNotification(testToken, {
 *   title: 'Test Notification',
 *   body: 'This is a test. Hare Krishna!',
 *   data: { type: 'test' }
 * });
 * console.log(result);
 * 
 * 
 * RATE LIMITS:
 * 
 * FCM Free Tier:
 * - Unlimited messages
 * - No cost for push notifications
 * - Rate limit: ~1000 messages/second
 * 
 * For bulk sends:
 * - Use sendBulkNotifications (up to 500 tokens)
 * - For more, batch into groups of 500
 */