import nodemailer from 'nodemailer';
import Mail from 'nodemailer/lib/mailer';

/**
 * Email Service
 * Send email notifications using Nodemailer
 */

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
}

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

interface EmailResponse {
  success: boolean;
  message: string;
  messageId?: string;
  error?: string;
}

// Email configuration
const emailConfig: EmailConfig = {
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASSWORD || '',
  },
  from: process.env.EMAIL_FROM || 'ISKCON Bhopal <noreply@iskonbhopal.com>',
};

// Create transporter
let transporter: Mail | null = null;

try {
  if (emailConfig.auth.user && emailConfig.auth.pass) {
    transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: emailConfig.auth,
    });
    console.log('✅ Email transporter initialized');
  } else {
    console.warn('⚠️ Email credentials not configured. Email features will be disabled.');
  }
} catch (error: any) {
  console.error('❌ Error initializing email transporter:', error.message);
}

/**
 * @desc    Send email
 * @param   options - Email options (to, subject, text/html)
 * @returns Promise<EmailResponse>
 */
export const sendEmail = async (
  options: EmailOptions
): Promise<EmailResponse> => {
  try {
    if (!transporter) {
      console.warn('Email service not configured. Email not sent.');
      return {
        success: false,
        message: 'Email service not configured',
      };
    }

    const mailOptions = {
      from: emailConfig.from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email sent successfully to ${options.to}`);

    return {
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId,
    };
  } catch (error: any) {
    console.error('❌ Error sending email:', error.message);
    return {
      success: false,
      message: 'Failed to send email',
      error: error.message,
    };
  }
};

/**
 * @desc    Send welcome email to new user
 * @param   email - User's email
 * @param   name - User's name
 * @returns Promise<EmailResponse>
 */
export const sendWelcomeEmail = async (
  email: string,
  name: string
): Promise<EmailResponse> => {
  const subject = 'Welcome to ISKCON Bhopal! 🙏';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #ff6b35; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        .features { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; }
        .feature { margin: 15px 0; padding: 10px; border-left: 3px solid #ff6b35; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕉️ Hare Krishna!</h1>
          <p>Welcome to ISKCON Bhopal</p>
        </div>
        <div class="content">
          <h2>Dear ${name},</h2>
          <p>We are delighted to welcome you to the ISKCON Bhopal family! 🙏</p>
          
          <p>Your spiritual journey with us begins now. Through our app, you can:</p>
          
          <div class="features">
            <div class="feature">📸 <strong>Daily Darshan:</strong> View beautiful deity darshan photos</div>
            <div class="feature">🎪 <strong>Temple Events:</strong> Register for programs and festivals</div>
            <div class="feature">🎫 <strong>Prasadam Coupons:</strong> Generate free prasadam coupons</div>
            <div class="feature">🏠 <strong>Home Programs:</strong> Request sankirtan programs at your home</div>
            <div class="feature">📖 <strong>Bhagavad Gita:</strong> Read all 700 verses with translations</div>
            <div class="feature">🎬 <strong>Lectures:</strong> Watch spiritual lectures and classes</div>
            <div class="feature">📚 <strong>Books Library:</strong> Access spiritual literature</div>
          </div>
          
          <p style="text-align: center;">
            <a href="https://iskonbhopal.com" class="button">Explore the App</a>
          </p>
          
          <p><strong>Temple Address:</strong><br>
          ISKCON Bhopal<br>
          Hare Krishna Land, Gram Chuna Bhatti<br>
          Kolar Road, Bhopal - 462042<br>
          Madhya Pradesh, India</p>
          
          <p><strong>Contact:</strong><br>
          📞 +91 755-4274411<br>
          📧 info@iskonbhopal.com</p>
          
          <p>We look forward to seeing you at the temple soon!</p>
          
          <p><strong>Hare Krishna! 🙏</strong><br>
          ISKCON Bhopal Team</p>
        </div>
        <div class="footer">
          <p>© 2025 ISKCON Bhopal. All rights reserved.</p>
          <p>International Society for Krishna Consciousness</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * @desc    Send OTP email
 * @param   email - User's email
 * @param   otp - 6-digit OTP
 * @returns Promise<EmailResponse>
 */
export const sendOTPEmail = async (
  email: string,
  otp: string
): Promise<EmailResponse> => {
  const subject = 'Your OTP for ISKCON Bhopal App';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ff6b35; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; text-align: center; border-radius: 0 0 10px 10px; }
        .otp { font-size: 36px; font-weight: bold; color: #ff6b35; letter-spacing: 10px; margin: 30px 0; padding: 20px; background: white; border-radius: 10px; }
        .warning { color: #d9534f; margin-top: 20px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 OTP Verification</h1>
        </div>
        <div class="content">
          <p>Your OTP for ISKCON Bhopal app is:</p>
          <div class="otp">${otp}</div>
          <p><strong>This OTP is valid for 10 minutes.</strong></p>
          <p class="warning">⚠️ Please do not share this OTP with anyone.</p>
          <p style="margin-top: 30px;">Hare Krishna! 🙏</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * @desc    Send coupon generation confirmation email
 * @param   email - User's email
 * @param   couponCode - Coupon code
 * @param   festivalName - Festival name
 * @param   qrCodeUrl - QR code image URL
 * @returns Promise<EmailResponse>
 */
export const sendCouponEmail = async (
  email: string,
  couponCode: string,
  festivalName: string,
  qrCodeUrl?: string
): Promise<EmailResponse> => {
  const subject = `Prasadam Coupon for ${festivalName} 🎫`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ff6b35; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; text-align: center; border-radius: 0 0 10px 10px; }
        .coupon { background: white; padding: 30px; border-radius: 10px; margin: 20px 0; border: 2px dashed #ff6b35; }
        .coupon-code { font-size: 24px; font-weight: bold; color: #ff6b35; margin: 20px 0; letter-spacing: 2px; }
        .qr-code { margin: 20px 0; }
        .instructions { text-align: left; background: #fff3cd; padding: 15px; border-radius: 5px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎫 Prasadam Coupon Generated</h1>
        </div>
        <div class="content">
          <h2>${festivalName}</h2>
          <p>Your prasadam coupon has been generated successfully!</p>
          
          <div class="coupon">
            <p><strong>Coupon Code:</strong></p>
            <div class="coupon-code">${couponCode}</div>
            
            ${qrCodeUrl ? `
              <div class="qr-code">
                <img src="${qrCodeUrl}" alt="QR Code" width="200" height="200" />
              </div>
            ` : ''}
          </div>
          
          <div class="instructions">
            <h3>📋 Instructions:</h3>
            <ol>
              <li>Show this coupon at the prasadam counter</li>
              <li>Present the QR code for scanning</li>
              <li>Receive your blessed prasadam</li>
            </ol>
            <p><strong>⚠️ Note:</strong> Each coupon can be used only once.</p>
          </div>
          
          <p style="margin-top: 30px;">See you at the temple! Hare Krishna! 🙏</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * @desc    Send event registration confirmation email
 * @param   email - User's email
 * @param   name - User's name
 * @param   eventName - Event name
 * @param   eventDate - Event date
 * @param   eventTime - Event time
 * @param   venue - Venue
 * @returns Promise<EmailResponse>
 */
export const sendEventRegistrationEmail = async (
  email: string,
  name: string,
  eventName: string,
  eventDate: string,
  eventTime: string,
  venue: string
): Promise<EmailResponse> => {
  const subject = `Registration Confirmed: ${eventName}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .event-details { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; }
        .detail-row { margin: 10px 0; padding: 10px; border-bottom: 1px solid #eee; }
        .detail-label { font-weight: bold; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Registration Confirmed</h1>
        </div>
        <div class="content">
          <h2>Dear ${name},</h2>
          <p>You are successfully registered for:</p>
          
          <div class="event-details">
            <h3 style="color: #ff6b35; margin-top: 0;">${eventName}</h3>
            
            <div class="detail-row">
              <span class="detail-label">📅 Date:</span> ${eventDate}
            </div>
            <div class="detail-row">
              <span class="detail-label">⏰ Time:</span> ${eventTime}
            </div>
            <div class="detail-row">
              <span class="detail-label">📍 Venue:</span> ${venue}
            </div>
          </div>
          
          <p><strong>What to bring:</strong></p>
          <ul>
            <li>This confirmation email (optional)</li>
            <li>A joyful heart and open mind</li>
          </ul>
          
          <p>We look forward to seeing you at the event!</p>
          
          <p><strong>Hare Krishna! 🙏</strong><br>
          ISKCON Bhopal Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * @desc    Send sankirtan request confirmation email
 * @param   email - User's email
 * @param   name - User's name
 * @param   referenceNumber - Request reference number
 * @param   programType - Type of program
 * @param   date - Preferred date
 * @returns Promise<EmailResponse>
 */
export const sendSankirtanRequestEmail = async (
  email: string,
  name: string,
  referenceNumber: string,
  programType: string,
  date: string
): Promise<EmailResponse> => {
  const subject = `Sankirtan Request Submitted: ${referenceNumber}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #007bff; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .ref-number { font-size: 24px; font-weight: bold; color: #007bff; margin: 20px 0; }
        .info-box { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏠 Sankirtan Request Received</h1>
        </div>
        <div class="content">
          <h2>Dear ${name},</h2>
          <p>Your sankirtan request has been submitted successfully!</p>
          
          <div class="info-box">
            <p><strong>Reference Number:</strong></p>
            <div class="ref-number">${referenceNumber}</div>
            
            <p><strong>Program Type:</strong> ${programType}</p>
            <p><strong>Preferred Date:</strong> ${date}</p>
          </div>
          
          <p><strong>What happens next?</strong></p>
          <ol>
            <li>Our team will review your request</li>
            <li>We will assign devotees for your program</li>
            <li>You will receive a confirmation call/SMS</li>
          </ol>
          
          <p>Please keep your reference number for future communication.</p>
          
          <p><strong>Hare Krishna! 🙏</strong><br>
          ISKCON Bhopal Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * @desc    Send password reset email
 * @param   email - User's email
 * @param   resetToken - Password reset token
 * @param   resetUrl - Password reset URL
 * @returns Promise<EmailResponse>
 */
export const sendPasswordResetEmail = async (
  email: string,
  resetToken: string,
  resetUrl: string
): Promise<EmailResponse> => {
  const subject = 'Password Reset Request - ISKCON Bhopal';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #d9534f; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #d9534f; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .warning { background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔒 Password Reset Request</h1>
        </div>
        <div class="content">
          <p>You requested to reset your password for ISKCON Bhopal app.</p>
          
          <p style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </p>
          
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #007bff;">${resetUrl}</p>
          
          <div class="warning">
            <p><strong>⚠️ Security Notice:</strong></p>
            <ul>
              <li>This link is valid for 1 hour only</li>
              <li>If you didn't request this, please ignore this email</li>
              <li>Your password will remain unchanged</li>
            </ul>
          </div>
          
          <p><strong>Hare Krishna! 🙏</strong><br>
          ISKCON Bhopal Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * @desc    Send bulk emails
 * @param   recipients - Array of email addresses
 * @param   subject - Email subject
 * @param   html - HTML content
 * @returns Promise<EmailResponse[]>
 */
export const sendBulkEmails = async (
  recipients: string[],
  subject: string,
  html: string
): Promise<EmailResponse[]> => {
  const promises = recipients.map((email) =>
    sendEmail({ to: email, subject, html })
  );
  return Promise.all(promises);
};

/**
 * @desc    Test email service
 * @returns Promise<EmailResponse>
 */
export const testEmailService = async (): Promise<EmailResponse> => {
  const testEmail = process.env.TEST_EMAIL || 'test@example.com';
  const subject = 'Test Email from ISKCON Bhopal App';
  const html = '<h1>Test Email</h1><p>This is a test email from ISKCON Bhopal app. Hare Krishna! 🙏</p>';
  
  return sendEmail({ to: testEmail, subject, html });
};

/**
 * @desc    Check if email service is configured
 * @returns boolean
 */
export const isEmailConfigured = (): boolean => {
  return !!transporter;
};

export default {
  sendEmail,
  sendWelcomeEmail,
  sendOTPEmail,
  sendCouponEmail,
  sendEventRegistrationEmail,
  sendSankirtanRequestEmail,
  sendPasswordResetEmail,
  sendBulkEmails,
  testEmailService,
  isEmailConfigured,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Send welcome email:
 *    import { sendWelcomeEmail } from '../services/emailService';
 *    
 *    await sendWelcomeEmail(user.email, user.fullName);
 * 
 * 2. Send OTP email:
 *    import { sendOTPEmail } from '../services/emailService';
 *    
 *    await sendOTPEmail(user.email, '123456');
 * 
 * 3. Send coupon email:
 *    import { sendCouponEmail } from '../services/emailService';
 *    
 *    await sendCouponEmail(
 *      user.email,
 *      'ISK-ABC123-XYZ789',
 *      'Janmashtami 2025',
 *      'https://example.com/qr-code.png'
 *    );
 * 
 * 4. Send event registration:
 *    import { sendEventRegistrationEmail } from '../services/emailService';
 *    
 *    await sendEventRegistrationEmail(
 *      user.email,
 *      user.fullName,
 *      'Sunday Satsang',
 *      '10 Nov 2025',
 *      '6:00 PM',
 *      'ISKCON Bhopal'
 *    );
 * 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Using Gmail (Recommended for testing):
 *    - Enable 2-Step Verification on your Google Account
 *    - Generate App Password: https://myaccount.google.com/apppasswords
 *    - Use the 16-character password in .env
 * 
 * 2. Add to .env:
 *    EMAIL_HOST=smtp.gmail.com
 *    EMAIL_PORT=587
 *    EMAIL_SECURE=false
 *    EMAIL_USER=your-email@gmail.com
 *    EMAIL_PASSWORD=your-16-char-app-password
 *    EMAIL_FROM=ISKCON Bhopal <your-email@gmail.com>
 *    TEST_EMAIL=test@example.com
 * 
 * 3. Install dependencies:
 *    npm install nodemailer
 *    npm install --save-dev @types/nodemailer
 * 
 * 4. For production, use services like:
 *    - SendGrid (https://sendgrid.com/)
 *    - AWS SES (https://aws.amazon.com/ses/)
 *    - Mailgun (https://www.mailgun.com/)
 * 
 * 
 * GMAIL SETUP (Step by Step):
 * 
 * 1. Go to https://myaccount.google.com/security
 * 2. Enable 2-Step Verification
 * 3. Go to https://myaccount.google.com/apppasswords
 * 4. Select app: "Mail"
 * 5. Select device: "Other" → Enter "ISKCON Bhopal App"
 * 6. Click "Generate"
 * 7. Copy the 16-character password
 * 8. Add to .env as EMAIL_PASSWORD
 * 
 * 
 * ENVIRONMENT VARIABLES:
 * 
 * EMAIL_HOST=smtp.gmail.com
 * EMAIL_PORT=587
 * EMAIL_SECURE=false
 * EMAIL_USER=your-email@gmail.com
 * EMAIL_PASSWORD=abcd efgh ijkl mnop
 * EMAIL_FROM=ISKCON Bhopal <your-email@gmail.com>
 * TEST_EMAIL=test@example.com
 * 
 * 
 * ERROR HANDLING:
 * 
 * All functions return EmailResponse:
 * {
 *   success: boolean,
 *   message: string,
 *   messageId?: string,
 *   error?: string
 * }
 * 
 * Always check result.success before proceeding.
 * Email failures should not break application flow.
 * 
 * 
 * EMAIL TEMPLATES:
 * 
 * All emails include:
 * - Branded header with ISKCON colors
 * - Clean, responsive HTML design
 * - Mobile-friendly layout
 * - "Hare Krishna" signature
 * - Professional styling
 * 
 * 
 * TESTING:
 * 
 * Test the email service:
 * import { testEmailService } from '../services/emailService';
 * 
 * const result = await testEmailService();
 * console.log(result);
 */