import QRCode from 'qrcode';

/**
 * QR Code Service
 * Generate and manage QR codes for coupons, events, etc.
 */

interface QRCodeOptions {
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  type?: 'image/png' | 'image/jpeg' | 'image/webp';
  quality?: number;
  margin?: number;
  width?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

interface QRCodeResult {
  success: boolean;
  dataUrl?: string;
  error?: string;
}

interface QRCodeBufferResult {
  success: boolean;
  buffer?: Buffer;
  error?: string;
}

/**
 * @desc    Generate QR code as data URL (base64)
 * @param   data - Data to encode (string)
 * @param   options - QR code options
 * @returns Promise<QRCodeResult>
 */
export const generateQRCode = async (
  data: string,
  options?: QRCodeOptions
): Promise<QRCodeResult> => {
  try {
    if (!data || data.trim().length === 0) {
      throw new Error('Data is required to generate QR code');
    }

    const qrOptions = {
      errorCorrectionLevel: options?.errorCorrectionLevel || 'M',
      type: options?.type || 'image/png',
      quality: options?.quality || 0.92,
      margin: options?.margin || 2,
      width: options?.width || 300,
      color: {
        dark: options?.color?.dark || '#000000',
        light: options?.color?.light || '#FFFFFF',
      },
    };

    const dataUrl = await QRCode.toDataURL(data, qrOptions);

    console.log(`✅ QR code generated successfully`);

    return {
      success: true,
      dataUrl: dataUrl,
    };
  } catch (error: any) {
    console.error('❌ Error generating QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate QR code as buffer (for file upload)
 * @param   data - Data to encode
 * @param   options - QR code options
 * @returns Promise<QRCodeBufferResult>
 */
export const generateQRCodeBuffer = async (
  data: string,
  options?: QRCodeOptions
): Promise<QRCodeBufferResult> => {
  try {
    if (!data || data.trim().length === 0) {
      throw new Error('Data is required to generate QR code');
    }

    const qrOptions = {
      errorCorrectionLevel: options?.errorCorrectionLevel || 'M',
      type: options?.type || 'image/png',
      quality: options?.quality || 0.92,
      margin: options?.margin || 2,
      width: options?.width || 300,
      color: {
        dark: options?.color?.dark || '#000000',
        light: options?.color?.light || '#FFFFFF',
      },
    };

    const buffer = await QRCode.toBuffer(data, qrOptions);

    console.log(`✅ QR code buffer generated successfully`);

    return {
      success: true,
      buffer: buffer,
    };
  } catch (error: any) {
    console.error('❌ Error generating QR code buffer:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate QR code for coupon
 * @param   couponCode - Coupon code (e.g., ISK-ABC123-XYZ789)
 * @param   userId - User ID
 * @param   festivalId - Festival ID
 * @returns Promise<QRCodeResult>
 */
export const generateCouponQRCode = async (
  couponCode: string,
  userId: string,
  festivalId: string
): Promise<QRCodeResult> => {
  try {
    // Create structured data for QR code
    const qrData = JSON.stringify({
      type: 'coupon',
      code: couponCode,
      userId: userId,
      festivalId: festivalId,
      timestamp: Date.now(),
    });

    return generateQRCode(qrData, {
      errorCorrectionLevel: 'H', // High error correction for coupons
      width: 400,
      margin: 3,
      color: {
        dark: '#FF6B35', // ISKCON orange
        light: '#FFFFFF',
      },
    });
  } catch (error: any) {
    console.error('❌ Error generating coupon QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate QR code for event registration
 * @param   registrationId - Registration ID
 * @param   eventId - Event ID
 * @param   userId - User ID
 * @returns Promise<QRCodeResult>
 */
export const generateEventQRCode = async (
  registrationId: string,
  eventId: string,
  userId: string
): Promise<QRCodeResult> => {
  try {
    const qrData = JSON.stringify({
      type: 'event',
      registrationId: registrationId,
      eventId: eventId,
      userId: userId,
      timestamp: Date.now(),
    });

    return generateQRCode(qrData, {
      errorCorrectionLevel: 'H',
      width: 350,
      margin: 2,
      color: {
        dark: '#007BFF', // Blue for events
        light: '#FFFFFF',
      },
    });
  } catch (error: any) {
    console.error('❌ Error generating event QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate QR code for sankirtan request
 * @param   referenceNumber - Request reference number
 * @param   userId - User ID
 * @returns Promise<QRCodeResult>
 */
export const generateSankirtanQRCode = async (
  referenceNumber: string,
  userId: string
): Promise<QRCodeResult> => {
  try {
    const qrData = JSON.stringify({
      type: 'sankirtan',
      referenceNumber: referenceNumber,
      userId: userId,
      timestamp: Date.now(),
    });

    return generateQRCode(qrData, {
      errorCorrectionLevel: 'H',
      width: 350,
      margin: 2,
    });
  } catch (error: any) {
    console.error('❌ Error generating sankirtan QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate QR code for payment
 * @param   orderId - Razorpay order ID
 * @param   amount - Payment amount
 * @returns Promise<QRCodeResult>
 */
export const generatePaymentQRCode = async (
  orderId: string,
  amount: number
): Promise<QRCodeResult> => {
  try {
    const qrData = JSON.stringify({
      type: 'payment',
      orderId: orderId,
      amount: amount,
      timestamp: Date.now(),
    });

    return generateQRCode(qrData, {
      errorCorrectionLevel: 'H',
      width: 350,
      margin: 2,
      color: {
        dark: '#28A745', // Green for payments
        light: '#FFFFFF',
      },
    });
  } catch (error: any) {
    console.error('❌ Error generating payment QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate UPI payment QR code
 * @param   upiId - UPI ID (e.g., temple@upi)
 * @param   amount - Payment amount
 * @param   name - Payee name
 * @param   note - Payment note
 * @returns Promise<QRCodeResult>
 */
export const generateUPIQRCode = async (
  upiId: string,
  amount: number,
  name: string = 'ISKCON Bhopal',
  note: string = 'Donation'
): Promise<QRCodeResult> => {
  try {
    // UPI QR code format
    // upi://pay?pa=UPI_ID&pn=NAME&am=AMOUNT&cu=INR&tn=NOTE
    const upiData = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(
      name
    )}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;

    return generateQRCode(upiData, {
      errorCorrectionLevel: 'M',
      width: 400,
      margin: 3,
      color: {
        dark: '#6C63FF', // Purple for UPI
        light: '#FFFFFF',
      },
    });
  } catch (error: any) {
    console.error('❌ Error generating UPI QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate WiFi QR code
 * @param   ssid - WiFi SSID
 * @param   password - WiFi password
 * @param   security - Security type (WPA, WEP, nopass)
 * @returns Promise<QRCodeResult>
 */
export const generateWiFiQRCode = async (
  ssid: string,
  password: string,
  security: 'WPA' | 'WEP' | 'nopass' = 'WPA'
): Promise<QRCodeResult> => {
  try {
    // WiFi QR code format
    // WIFI:T:WPA;S:SSID;P:PASSWORD;;
    const wifiData = `WIFI:T:${security};S:${ssid};P:${password};;`;

    return generateQRCode(wifiData, {
      errorCorrectionLevel: 'H',
      width: 300,
      margin: 2,
    });
  } catch (error: any) {
    console.error('❌ Error generating WiFi QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate vCard QR code (contact information)
 * @param   name - Full name
 * @param   phone - Phone number
 * @param   email - Email address
 * @param   organization - Organization name
 * @returns Promise<QRCodeResult>
 */
export const generateVCardQRCode = async (
  name: string,
  phone: string,
  email?: string,
  organization?: string
): Promise<QRCodeResult> => {
  try {
    // vCard format
    let vCardData = 'BEGIN:VCARD\n';
    vCardData += 'VERSION:3.0\n';
    vCardData += `FN:${name}\n`;
    vCardData += `TEL:${phone}\n`;
    if (email) vCardData += `EMAIL:${email}\n`;
    if (organization) vCardData += `ORG:${organization}\n`;
    vCardData += 'END:VCARD';

    return generateQRCode(vCardData, {
      errorCorrectionLevel: 'M',
      width: 300,
      margin: 2,
    });
  } catch (error: any) {
    console.error('❌ Error generating vCard QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Generate URL QR code
 * @param   url - URL to encode
 * @param   options - QR code options
 * @returns Promise<QRCodeResult>
 */
export const generateURLQRCode = async (
  url: string,
  options?: QRCodeOptions
): Promise<QRCodeResult> => {
  try {
    // Validate URL
    try {
      new URL(url);
    } catch {
      throw new Error('Invalid URL format');
    }

    return generateQRCode(url, {
      errorCorrectionLevel: 'M',
      width: 300,
      margin: 2,
      ...options,
    });
  } catch (error: any) {
    console.error('❌ Error generating URL QR code:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Parse QR code data
 * @param   qrData - QR code data string
 * @returns Parsed object or original string
 */
export const parseQRCodeData = (qrData: string): any => {
  try {
    // Try to parse as JSON
    const parsed = JSON.parse(qrData);
    return parsed;
  } catch {
    // Return original string if not JSON
    return qrData;
  }
};

/**
 * @desc    Validate coupon QR code data
 * @param   qrData - QR code data
 * @returns boolean
 */
export const validateCouponQRData = (qrData: string): boolean => {
  try {
    const parsed = parseQRCodeData(qrData);
    
    if (typeof parsed === 'object' && parsed !== null) {
      return (
        parsed.type === 'coupon' &&
        typeof parsed.code === 'string' &&
        typeof parsed.userId === 'string' &&
        typeof parsed.festivalId === 'string' &&
        typeof parsed.timestamp === 'number'
      );
    }
    
    return false;
  } catch {
    return false;
  }
};

/**
 * @desc    Validate event QR code data
 * @param   qrData - QR code data
 * @returns boolean
 */
export const validateEventQRData = (qrData: string): boolean => {
  try {
    const parsed = parseQRCodeData(qrData);
    
    if (typeof parsed === 'object' && parsed !== null) {
      return (
        parsed.type === 'event' &&
        typeof parsed.registrationId === 'string' &&
        typeof parsed.eventId === 'string' &&
        typeof parsed.userId === 'string' &&
        typeof parsed.timestamp === 'number'
      );
    }
    
    return false;
  } catch {
    return false;
  }
};

/**
 * @desc    Extract coupon code from QR data
 * @param   qrData - QR code data
 * @returns Coupon code or null
 */
export const extractCouponCode = (qrData: string): string | null => {
  try {
    const parsed = parseQRCodeData(qrData);
    
    if (validateCouponQRData(qrData)) {
      return parsed.code;
    }
    
    return null;
  } catch {
    return null;
  }
};

/**
 * @desc    Generate QR code with logo (centered)
 * @param   data - Data to encode
 * @param   logoUrl - Logo image URL or base64
 * @returns Promise<QRCodeResult>
 */
export const generateQRCodeWithLogo = async (
  data: string,
  logoUrl: string
): Promise<QRCodeResult> => {
  try {
    // Note: Basic QR code generation
    // For logo overlay, you'd need canvas manipulation
    // This is a simplified version
    
    const result = await generateQRCode(data, {
      errorCorrectionLevel: 'H', // High correction needed for logo overlay
      width: 500,
      margin: 4,
    });

    // TODO: Implement logo overlay using canvas
    // For now, returning basic QR code
    
    return result;
  } catch (error: any) {
    console.error('❌ Error generating QR code with logo:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Get QR code size in bytes
 * @param   dataUrl - QR code data URL
 * @returns Size in bytes
 */
export const getQRCodeSize = (dataUrl: string): number => {
  try {
    const base64 = dataUrl.split(',')[1];
    const size = Math.ceil((base64.length * 3) / 4);
    return size;
  } catch {
    return 0;
  }
};

/**
 * @desc    Get QR code format from data URL
 * @param   dataUrl - QR code data URL
 * @returns Format (png, jpeg, webp)
 */
export const getQRCodeFormat = (dataUrl: string): string => {
  try {
    const match = dataUrl.match(/data:image\/(.*?);base64/);
    return match ? match[1] : 'png';
  } catch {
    return 'png';
  }
};

export default {
  generateQRCode,
  generateQRCodeBuffer,
  generateCouponQRCode,
  generateEventQRCode,
  generateSankirtanQRCode,
  generatePaymentQRCode,
  generateUPIQRCode,
  generateWiFiQRCode,
  generateVCardQRCode,
  generateURLQRCode,
  parseQRCodeData,
  validateCouponQRData,
  validateEventQRData,
  extractCouponCode,
  generateQRCodeWithLogo,
  getQRCodeSize,
  getQRCodeFormat,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Generate coupon QR code:
 *    import { generateCouponQRCode } from '../services/qrService';
 *    
 *    const result = await generateCouponQRCode(
 *      'ISK-ABC123-XYZ789',
 *      user._id.toString(),
 *      festival._id.toString()
 *    );
 *    
 *    if (result.success) {
 *      coupon.qrCode = result.dataUrl; // Save to database
 *      await coupon.save();
 *    }
 * 
 * 2. Generate event registration QR code:
 *    import { generateEventQRCode } from '../services/qrService';
 *    
 *    const result = await generateEventQRCode(
 *      registration._id.toString(),
 *      event._id.toString(),
 *      user._id.toString()
 *    );
 *    
 *    registration.qrCode = result.dataUrl;
 * 
 * 3. Scan and validate coupon QR code:
 *    import { validateCouponQRData, extractCouponCode } from '../services/qrService';
 *    
 *    export const scanCoupon = async (req, res, next) => {
 *      const { qrData } = req.body;
 *      
 *      // Validate QR data format
 *      if (!validateCouponQRData(qrData)) {
 *        throw new AppError('Invalid QR code format', 400);
 *      }
 *      
 *      // Extract coupon code
 *      const couponCode = extractCouponCode(qrData);
 *      
 *      // Find coupon in database
 *      const coupon = await Coupon.findOne({ couponCode });
 *      
 *      if (!coupon) {
 *        throw new AppError('Coupon not found', 404);
 *      }
 *      
 *      if (coupon.status === 'used') {
 *        throw new AppError('Coupon already used', 400);
 *      }
 *      
 *      // Mark as used
 *      coupon.status = 'used';
 *      coupon.usedAt = new Date();
 *      await coupon.save();
 *      
 *      res.json({ success: true, message: 'Coupon scanned successfully' });
 *    };
 * 
 * 4. Generate UPI payment QR code:
 *    import { generateUPIQRCode } from '../services/qrService';
 *    
 *    const result = await generateUPIQRCode(
 *      'temple@paytm',
 *      100, // ₹100
 *      'ISKCON Bhopal',
 *      'Donation for Temple Construction'
 *    );
 *    
 *    // Display QR code for user to scan with any UPI app
 * 
 * 5. Generate URL QR code (for sharing):
 *    import { generateURLQRCode } from '../services/qrService';
 *    
 *    const result = await generateURLQRCode(
 *      'https://iskonbhopal.com/events/janmashtami-2025'
 *    );
 * 
 * 6. Generate custom QR code:
 *    import { generateQRCode } from '../services/qrService';
 *    
 *    const result = await generateQRCode('Hello ISKCON!', {
 *      errorCorrectionLevel: 'H',
 *      width: 500,
 *      margin: 4,
 *      color: {
 *        dark: '#FF6B35', // ISKCON orange
 *        light: '#FFF3E0', // Light orange background
 *      },
 *    });
 * 
 * 7. Generate QR code buffer (for upload to Cloudinary):
 *    import { generateQRCodeBuffer } from '../services/qrService';
 *    import { uploadImage } from '../services/cloudinaryService';
 *    
 *    const qrResult = await generateQRCodeBuffer(couponCode);
 *    
 *    if (qrResult.success && qrResult.buffer) {
 *      const uploadResult = await uploadImage(
 *        qrResult.buffer,
 *        `qr-${couponCode}.png`,
 *        'qr-codes'
 *      );
 *      
 *      coupon.qrCodeUrl = uploadResult.secureUrl;
 *    }
 * 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Install dependencies:
 *    npm install qrcode
 *    npm install --save-dev @types/qrcode
 * 
 * 2. No configuration needed - works out of the box!
 * 
 * 
 * QR CODE DATA STRUCTURE:
 * 
 * Coupon QR Code:
 * {
 *   type: 'coupon',
 *   code: 'ISK-ABC123-XYZ789',
 *   userId: '507f1f77bcf86cd799439011',
 *   festivalId: '507f1f77bcf86cd799439012',
 *   timestamp: 1699888888000
 * }
 * 
 * Event QR Code:
 * {
 *   type: 'event',
 *   registrationId: '507f1f77bcf86cd799439013',
 *   eventId: '507f1f77bcf86cd799439014',
 *   userId: '507f1f77bcf86cd799439011',
 *   timestamp: 1699888888000
 * }
 * 
 * 
 * ERROR CORRECTION LEVELS:
 * 
 * L (Low):       ~7% error correction  - Use for clean environments
 * M (Medium):    ~15% error correction - Default, good balance
 * Q (Quartile):  ~25% error correction - Use when some damage expected
 * H (High):      ~30% error correction - Use for logos or damaged surfaces
 * 
 * For coupons: Use 'H' (high) - ensures scanning even if phone screen is cracked
 * 
 * 
 * QR CODE COLORS:
 * 
 * ISKCON Theme:
 * - Orange: #FF6B35 (primary)
 * - Blue: #007BFF (events)
 * - Green: #28A745 (payments)
 * - Purple: #6C63FF (UPI)
 * 
 * Always use high contrast between dark and light colors!
 * 
 * 
 * QR CODE SIZES:
 * 
 * - Small (display): 200x200 px
 * - Medium (default): 300x300 px
 * - Large (print): 500x500 px
 * - Coupons: 400x400 px (needs to be scannable from distance)
 * 
 * 
 * DATA URL FORMAT:
 * 
 * data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...
 * 
 * Can be directly used in:
 * - <img src="{dataUrl}" />
 * - Saved to database
 * - Sent via email
 * - Displayed in mobile app
 * 
 * 
 * BUFFER FORMAT:
 * 
 * Use buffer when:
 * - Uploading to Cloudinary
 * - Saving to file system
 * - Sending via API
 * - Processing further
 * 
 * 
 * UPI QR CODE FORMAT:
 * 
 * upi://pay?pa=UPI_ID&pn=NAME&am=AMOUNT&cu=INR&tn=NOTE
 * 
 * Parameters:
 * - pa: Payee address (UPI ID)
 * - pn: Payee name
 * - am: Amount
 * - cu: Currency (INR)
 * - tn: Transaction note
 * 
 * Compatible with all UPI apps:
 * - Google Pay
 * - PhonePe
 * - Paytm
 * - BHIM
 * - Bank apps
 * 
 * 
 * WIFI QR CODE FORMAT:
 * 
 * WIFI:T:WPA;S:NetworkName;P:Password;;
 * 
 * Parameters:
 * - T: Security type (WPA, WEP, nopass)
 * - S: SSID (network name)
 * - P: Password
 * 
 * Scan with camera app to connect automatically!
 * 
 * 
 * VCARD QR CODE:
 * 
 * Scan to add contact directly to phone:
 * - Name
 * - Phone
 * - Email
 * - Organization
 * 
 * 
 * SECURITY CONSIDERATIONS:
 * 
 * ✅ Always validate QR data on backend
 * ✅ Check timestamp to prevent replay attacks
 * ✅ Verify user ownership
 * ✅ Mark coupons as used immediately
 * ❌ Don't trust frontend validation alone
 * ❌ Don't include sensitive data in QR codes
 * 
 * 
 * PERFORMANCE:
 * 
 * - QR generation: ~10-50ms
 * - Very fast, can generate hundreds per second
 * - No external API calls needed
 * - Works offline
 * 
 * 
 * BEST PRACTICES:
 * 
 * 1. Use structured JSON data for custom QR codes
 * 2. Include type field for validation
 * 3. Add timestamp to prevent old QR codes
 * 4. Use high error correction for important codes
 * 5. Test scanning in different lighting conditions
 * 6. Keep data concise (smaller = faster scanning)
 * 7. Use appropriate colors (high contrast)
 * 
 * 
 * TESTING:
 * 
 * Test scanning with:
 * - Phone camera app
 * - Google Lens
 * - QR scanner apps
 * - Different phones (iOS/Android)
 * - Various lighting conditions
 * - Different distances
 */