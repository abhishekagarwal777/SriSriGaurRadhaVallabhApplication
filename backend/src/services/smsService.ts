import axios from 'axios';

/**
 * SMS Service
 * Send SMS notifications using Fast2SMS API
 */

interface SMSConfig {
  apiKey: string;
  senderId: string;
  baseURL: string;
}

interface SMSResponse {
  success: boolean;
  message: string;
  data?: any;
}

// Fast2SMS Configuration
const smsConfig: SMSConfig = {
  apiKey: process.env.FAST2SMS_API_KEY || '',
  senderId: process.env.FAST2SMS_SENDER_ID || 'ISKCON',
  baseURL: 'https://www.fast2sms.com/dev/bulkV2',
};

/**
 * @desc    Send SMS using Fast2SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   message - SMS message content
 * @returns Promise<SMSResponse>
 */
export const sendSMS = async (
  mobileNumber: string,
  message: string
): Promise<SMSResponse> => {
  try {
    // Validate mobile number
    if (!mobileNumber || mobileNumber.length !== 10) {
      throw new Error('Invalid mobile number. Must be 10 digits.');
    }

    // Validate message
    if (!message || message.trim().length === 0) {
      throw new Error('Message cannot be empty.');
    }

    // Check if API key is configured
    if (!smsConfig.apiKey) {
      console.warn('Fast2SMS API key not configured. SMS not sent.');
      return {
        success: false,
        message: 'SMS service not configured',
      };
    }

    // Remove +91 prefix if present
    const cleanNumber = mobileNumber.replace(/^\+91/, '');

    // Send SMS via Fast2SMS
    const response = await axios.post(
      smsConfig.baseURL,
      {
        sender_id: smsConfig.senderId,
        message: message,
        language: 'english',
        route: 'p', // Promotional route
        numbers: cleanNumber,
      },
      {
        headers: {
          authorization: smsConfig.apiKey,
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      }
    );

    if (response.data.return === true) {
      console.log(`SMS sent successfully to ${mobileNumber}`);
      return {
        success: true,
        message: 'SMS sent successfully',
        data: response.data,
      };
    } else {
      console.error('SMS sending failed:', response.data);
      return {
        success: false,
        message: response.data.message || 'Failed to send SMS',
        data: response.data,
      };
    }
  } catch (error: any) {
    console.error('Error sending SMS:', error.message);
    return {
      success: false,
      message: error.message || 'Failed to send SMS',
    };
  }
};

/**
 * @desc    Send OTP SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   otp - 6-digit OTP
 * @returns Promise<SMSResponse>
 */
export const sendOTP = async (
  mobileNumber: string,
  otp: string
): Promise<SMSResponse> => {
  const message = `Your OTP for ISKCON Bhopal app is ${otp}. Valid for 10 minutes. Do not share with anyone. Hare Krishna!`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send coupon generation confirmation SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   couponCode - Coupon code
 * @param   festivalName - Festival name
 * @returns Promise<SMSResponse>
 */
export const sendCouponGeneratedSMS = async (
  mobileNumber: string,
  couponCode: string,
  festivalName: string
): Promise<SMSResponse> => {
  const message = `Your prasadam coupon ${couponCode} for ${festivalName} has been generated successfully. Show this at the prasadam counter. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send coupon used notification SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   couponCode - Coupon code
 * @param   festivalName - Festival name
 * @returns Promise<SMSResponse>
 */
export const sendCouponUsedSMS = async (
  mobileNumber: string,
  couponCode: string,
  festivalName: string
): Promise<SMSResponse> => {
  const message = `Your coupon ${couponCode} for ${festivalName} has been used successfully. Thank you for visiting ISKCON Bhopal. Hare Krishna!`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send sankirtan request submitted SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   referenceNumber - Request reference number
 * @returns Promise<SMSResponse>
 */
export const sendSankirtanRequestSubmittedSMS = async (
  mobileNumber: string,
  referenceNumber: string
): Promise<SMSResponse> => {
  const message = `Your sankirtan request ${referenceNumber} has been submitted successfully. We will contact you soon. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send sankirtan request approved SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   referenceNumber - Request reference number
 * @returns Promise<SMSResponse>
 */
export const sendSankirtanRequestApprovedSMS = async (
  mobileNumber: string,
  referenceNumber: string
): Promise<SMSResponse> => {
  const message = `Great news! Your sankirtan request ${referenceNumber} has been approved. We will assign devotees soon. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send sankirtan request rejected SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   referenceNumber - Request reference number
 * @param   reason - Rejection reason
 * @returns Promise<SMSResponse>
 */
export const sendSankirtanRequestRejectedSMS = async (
  mobileNumber: string,
  referenceNumber: string,
  reason: string
): Promise<SMSResponse> => {
  const message = `Your sankirtan request ${referenceNumber} has been declined. Reason: ${reason}. Please contact us for more details. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send devotee assignment notification to user
 * @param   mobileNumber - 10-digit mobile number
 * @param   referenceNumber - Request reference number
 * @returns Promise<SMSResponse>
 */
export const sendDevoteesAssignedToUserSMS = async (
  mobileNumber: string,
  referenceNumber: string
): Promise<SMSResponse> => {
  const message = `Devotees have been assigned for your sankirtan request ${referenceNumber}. They will contact you soon. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send devotee assignment notification to devotee
 * @param   devoteeMobile - Devotee's mobile number
 * @param   programType - Type of program
 * @param   date - Program date
 * @param   contactPerson - User's name
 * @param   contactMobile - User's mobile
 * @returns Promise<SMSResponse>
 */
export const sendDevoteeAssignmentSMS = async (
  devoteeMobile: string,
  programType: string,
  date: string,
  contactPerson: string,
  contactMobile: string
): Promise<SMSResponse> => {
  const message = `You are assigned for ${programType} on ${date}. Contact: ${contactPerson} - ${contactMobile}. Please confirm your availability. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(devoteeMobile, message);
};

/**
 * @desc    Send program scheduled confirmation SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   referenceNumber - Request reference number
 * @param   date - Scheduled date
 * @param   time - Scheduled time
 * @returns Promise<SMSResponse>
 */
export const sendProgramScheduledSMS = async (
  mobileNumber: string,
  referenceNumber: string,
  date: string,
  time: string
): Promise<SMSResponse> => {
  const message = `Your sankirtan program ${referenceNumber} is confirmed for ${date} at ${time}. Looking forward to seeing you! Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send event registration confirmation SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   eventName - Event name
 * @param   date - Event date
 * @param   venue - Event venue
 * @returns Promise<SMSResponse>
 */
export const sendEventRegistrationSMS = async (
  mobileNumber: string,
  eventName: string,
  date: string,
  venue: string
): Promise<SMSResponse> => {
  const message = `You are registered for ${eventName} on ${date} at ${venue}. See you there! Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send event cancellation SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   eventName - Event name
 * @param   reason - Cancellation reason
 * @returns Promise<SMSResponse>
 */
export const sendEventCancellationSMS = async (
  mobileNumber: string,
  eventName: string,
  reason: string
): Promise<SMSResponse> => {
  const message = `Event "${eventName}" has been cancelled. Reason: ${reason}. We apologize for the inconvenience. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send event rescheduled SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   eventName - Event name
 * @param   newDate - New event date
 * @param   newTime - New event time
 * @returns Promise<SMSResponse>
 */
export const sendEventRescheduledSMS = async (
  mobileNumber: string,
  eventName: string,
  newDate: string,
  newTime: string
): Promise<SMSResponse> => {
  const message = `Event "${eventName}" has been rescheduled to ${newDate} at ${newTime}. Please mark your calendar. Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send welcome SMS to new user
 * @param   mobileNumber - 10-digit mobile number
 * @param   userName - User's name
 * @returns Promise<SMSResponse>
 */
export const sendWelcomeSMS = async (
  mobileNumber: string,
  userName: string
): Promise<SMSResponse> => {
  const message = `Welcome to ISKCON Bhopal, ${userName}! Download darshan, attend events, generate prasadam coupons, and more. Hare Krishna!`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Send bulk SMS to multiple numbers
 * @param   mobileNumbers - Array of mobile numbers
 * @param   message - SMS message
 * @returns Promise<SMSResponse[]>
 */
export const sendBulkSMS = async (
  mobileNumbers: string[],
  message: string
): Promise<SMSResponse[]> => {
  const promises = mobileNumbers.map((number) => sendSMS(number, message));
  return Promise.all(promises);
};

/**
 * @desc    Send payment confirmation SMS
 * @param   mobileNumber - 10-digit mobile number
 * @param   amount - Payment amount
 * @param   transactionId - Transaction ID
 * @param   purpose - Payment purpose
 * @returns Promise<SMSResponse>
 */
export const sendPaymentConfirmationSMS = async (
  mobileNumber: string,
  amount: number,
  transactionId: string,
  purpose: string
): Promise<SMSResponse> => {
  const message = `Your payment of Rs.${amount} for ${purpose} is successful. Transaction ID: ${transactionId}. Thank you! Hare Krishna! - ISKCON Bhopal`;
  return sendSMS(mobileNumber, message);
};

/**
 * @desc    Test SMS service
 * @returns Promise<SMSResponse>
 */
export const testSMSService = async (): Promise<SMSResponse> => {
  const testNumber = process.env.TEST_MOBILE_NUMBER || '9999999999';
  const testMessage = 'This is a test message from ISKCON Bhopal app. Hare Krishna!';
  return sendSMS(testNumber, testMessage);
};

export default {
  sendSMS,
  sendOTP,
  sendCouponGeneratedSMS,
  sendCouponUsedSMS,
  sendSankirtanRequestSubmittedSMS,
  sendSankirtanRequestApprovedSMS,
  sendSankirtanRequestRejectedSMS,
  sendDevoteesAssignedToUserSMS,
  sendDevoteeAssignmentSMS,
  sendProgramScheduledSMS,
  sendEventRegistrationSMS,
  sendEventCancellationSMS,
  sendEventRescheduledSMS,
  sendWelcomeSMS,
  sendBulkSMS,
  sendPaymentConfirmationSMS,
  testSMSService,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Send OTP:
 *    import { sendOTP } from '../services/smsService';
 *    
 *    const result = await sendOTP('9876543210', '123456');
 *    if (result.success) {
 *      console.log('OTP sent successfully');
 *    }
 * 
 * 2. Send coupon generated SMS:
 *    import { sendCouponGeneratedSMS } from '../services/smsService';
 *    
 *    await sendCouponGeneratedSMS(
 *      user.mobileNumber,
 *      'ISK-ABC123-XYZ789',
 *      'Janmashtami 2025'
 *    );
 * 
 * 3. Send sankirtan request submitted:
 *    import { sendSankirtanRequestSubmittedSMS } from '../services/smsService';
 *    
 *    await sendSankirtanRequestSubmittedSMS(
 *      user.mobileNumber,
 *      'SK-ABC123-XYZ'
 *    );
 * 
 * 4. Send devotee assignment notification:
 *    import { sendDevoteeAssignmentSMS } from '../services/smsService';
 *    
 *    await sendDevoteeAssignmentSMS(
 *      '9876543210',
 *      'Full Program',
 *      '15/11/2025',
 *      'Abhishek Agarwal',
 *      '9876543211'
 *    );
 * 
 * 5. Send event registration confirmation:
 *    import { sendEventRegistrationSMS } from '../services/smsService';
 *    
 *    await sendEventRegistrationSMS(
 *      user.mobileNumber,
 *      'Sunday Satsang',
 *      '10/11/2025',
 *      'ISKCON Bhopal'
 *    );
 * 
 * 6. Send bulk SMS:
 *    import { sendBulkSMS } from '../services/smsService';
 *    
 *    const numbers = ['9876543210', '9876543211', '9876543212'];
 *    const message = 'New darshan uploaded! Check the app now. Hare Krishna!';
 *    
 *    const results = await sendBulkSMS(numbers, message);
 *    console.log(`Sent to ${results.filter(r => r.success).length} users`);
 * 
 * 7. In controller with error handling:
 *    import { sendSankirtanRequestApprovedSMS } from '../services/smsService';
 *    
 *    try {
 *      await sendSankirtanRequestApprovedSMS(
 *        request.contactPerson.mobileNumber,
 *        request.referenceNumber
 *      );
 *    } catch (error) {
 *      console.error('Failed to send SMS:', error);
 *      // Don't throw error - SMS failure shouldn't break the flow
 *    }
 * 
 * 
 * ENVIRONMENT VARIABLES REQUIRED:
 * 
 * FAST2SMS_API_KEY=your_fast2sms_api_key_here
 * FAST2SMS_SENDER_ID=ISKCON
 * TEST_MOBILE_NUMBER=9999999999
 * 
 * 
 * FAST2SMS SETUP:
 * 
 * 1. Sign up at https://www.fast2sms.com/
 * 2. Get your API key from dashboard
 * 3. Add credits to your account
 * 4. Set sender ID (6 characters, e.g., ISKCON)
 * 5. Add API key to .env file
 * 
 * 
 * SMS MESSAGE GUIDELINES:
 * 
 * ✅ DO:
 * - Keep messages under 160 characters when possible
 * - Include clear call-to-action
 * - Add sender identification (e.g., "- ISKCON Bhopal")
 * - Use "Hare Krishna!" greeting
 * - Include reference numbers for tracking
 * 
 * ❌ DON'T:
 * - Send promotional content to DND numbers
 * - Use special characters excessively
 * - Send sensitive information via SMS
 * - Send too many messages in short time
 * 
 * 
 * SMS ROUTING:
 * 
 * - Route 'p' (Promotional): For promotional messages
 * - Route 't' (Transactional): For OTPs, confirmations, alerts
 * 
 * Current implementation uses 'p' (Promotional) route.
 * For OTPs and transactional messages, you may want to use 't' route.
 * 
 * 
 * ERROR HANDLING:
 * 
 * The service returns a standard response:
 * {
 *   success: boolean,
 *   message: string,
 *   data?: any
 * }
 * 
 * Always check result.success before proceeding.
 * SMS failures should not break application flow.
 * 
 * 
 * TESTING:
 * 
 * Test the SMS service:
 * import { testSMSService } from '../services/smsService';
 * 
 * const result = await testSMSService();
 * console.log(result);
 * 
 * 
 * RATE LIMITING:
 * 
 * Fast2SMS has rate limits. Consider:
 * - Implementing queue for bulk SMS
 * - Adding delays between messages
 * - Using batch API for multiple recipients
 * - Monitoring usage and credits
 */