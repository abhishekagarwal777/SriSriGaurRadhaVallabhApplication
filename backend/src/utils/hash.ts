import bcrypt from 'bcryptjs';
import crypto from 'crypto';

/**
 * Hash Utilities
 * Password hashing, comparison, and encryption utilities
 */

// ======================
// BCRYPT CONFIGURATION
// ======================

const SALT_ROUNDS = 10; // Higher = more secure but slower

// ======================
// PASSWORD HASHING
// ======================

/**
 * @desc    Hash password using bcrypt
 * @param   password - Plain text password
 * @returns Promise<string> - Hashed password
 */
export const hashPassword = async (password: string): Promise<string> => {
  try {
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }

    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);

    return hashedPassword;
  } catch (error: any) {
    console.error('❌ Error hashing password:', error.message);
    throw error;
  }
};

/**
 * @desc    Compare plain password with hashed password
 * @param   plainPassword - Plain text password
 * @param   hashedPassword - Hashed password from database
 * @returns Promise<boolean> - True if passwords match
 */
export const comparePassword = async (
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> => {
  try {
    if (!plainPassword || !hashedPassword) {
      return false;
    }

    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    return isMatch;
  } catch (error: any) {
    console.error('❌ Error comparing passwords:', error.message);
    return false;
  }
};

// ======================
// OTP GENERATION
// ======================

/**
 * @desc    Generate random OTP
 * @param   length - Length of OTP (default: 6)
 * @returns string - Random OTP
 */
export const generateOTP = (length: number = 6): string => {
  const digits = '0123456789';
  let otp = '';

  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }

  return otp;
};

/**
 * @desc    Generate secure random OTP using crypto
 * @param   length - Length of OTP (default: 6)
 * @returns string - Cryptographically secure OTP
 */
export const generateSecureOTP = (length: number = 6): string => {
  const buffer = crypto.randomBytes(Math.ceil(length / 2));
  const otp = parseInt(buffer.toString('hex'), 16)
    .toString()
    .substring(0, length);

  // Pad with zeros if needed
  return otp.padStart(length, '0');
};

// ======================
// TOKEN GENERATION
// ======================

/**
 * @desc    Generate random token
 * @param   length - Length of token in bytes (default: 32)
 * @returns string - Random token
 */
export const generateRandomToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * @desc    Generate URL-safe random token
 * @param   length - Length of token in bytes (default: 32)
 * @returns string - URL-safe random token
 */
export const generateURLSafeToken = (length: number = 32): string => {
  return crypto
    .randomBytes(length)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};

// ======================
// COUPON CODE GENERATION
// ======================

/**
 * @desc    Generate unique coupon code
 * @returns string - Coupon code (ISK-ABC123-XYZ789)
 */
export const generateCouponCode = (): string => {
  const prefix = 'ISK';
  
  // Generate timestamp-based part (6 characters)
  const timestamp = Date.now().toString(36).toUpperCase().slice(-6);
  
  // Generate random part (8 characters)
  const randomPart = crypto
    .randomBytes(4)
    .toString('hex')
    .toUpperCase()
    .substring(0, 8);

  return `${prefix}-${timestamp}-${randomPart}`;
};

/**
 * @desc    Generate sankirtan reference number
 * @returns string - Reference number (SK-ABC123-XYZ)
 */
export const generateSankirtanReferenceNumber = (): string => {
  const prefix = 'SK';
  
  // Generate timestamp-based part (6 characters)
  const timestamp = Date.now().toString(36).toUpperCase().slice(-6);
  
  // Generate random part (3 characters)
  const randomPart = crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()
    .substring(0, 3);

  return `${prefix}-${timestamp}-${randomPart}`;
};

// ======================
// ENCRYPTION/DECRYPTION
// ======================

const ENCRYPTION_ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const IV_LENGTH = 16;

/**
 * @desc    Encrypt text
 * @param   text - Plain text to encrypt
 * @returns string - Encrypted text (hex format)
 */
export const encrypt = (text: string): string => {
  try {
    const key = Buffer.from(ENCRYPTION_KEY.substring(0, 64), 'hex');
    const iv = crypto.randomBytes(IV_LENGTH);
    
    const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    // Return IV + encrypted data
    return iv.toString('hex') + ':' + encrypted;
  } catch (error: any) {
    console.error('❌ Error encrypting:', error.message);
    throw new Error('Encryption failed');
  }
};

/**
 * @desc    Decrypt text
 * @param   encryptedText - Encrypted text (hex format)
 * @returns string - Decrypted plain text
 */
export const decrypt = (encryptedText: string): string => {
  try {
    const parts = encryptedText.split(':');
    const iv = Buffer.from(parts.shift()!, 'hex');
    const encrypted = parts.join(':');
    
    const key = Buffer.from(ENCRYPTION_KEY.substring(0, 64), 'hex');
    
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error: any) {
    console.error('❌ Error decrypting:', error.message);
    throw new Error('Decryption failed');
  }
};

// ======================
// HASHING (NON-PASSWORD)
// ======================

/**
 * @desc    Generate MD5 hash
 * @param   text - Text to hash
 * @returns string - MD5 hash
 */
export const generateMD5Hash = (text: string): string => {
  return crypto.createHash('md5').update(text).digest('hex');
};

/**
 * @desc    Generate SHA256 hash
 * @param   text - Text to hash
 * @returns string - SHA256 hash
 */
export const generateSHA256Hash = (text: string): string => {
  return crypto.createHash('sha256').update(text).digest('hex');
};

/**
 * @desc    Generate HMAC signature
 * @param   text - Text to sign
 * @param   secret - Secret key
 * @returns string - HMAC signature
 */
export const generateHMAC = (text: string, secret: string): string => {
  return crypto.createHmac('sha256', secret).update(text).digest('hex');
};

/**
 * @desc    Verify HMAC signature
 * @param   text - Original text
 * @param   signature - HMAC signature to verify
 * @param   secret - Secret key
 * @returns boolean - True if signature is valid
 */
export const verifyHMAC = (
  text: string,
  signature: string,
  secret: string
): boolean => {
  const expectedSignature = generateHMAC(text, secret);
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
};

// ======================
// UUID GENERATION
// ======================

/**
 * @desc    Generate UUID v4
 * @returns string - UUID
 */
export const generateUUID = (): string => {
  return crypto.randomUUID();
};

// ======================
// PASSWORD VALIDATION
// ======================

/**
 * @desc    Validate password strength
 * @param   password - Password to validate
 * @returns object - Validation result
 */
export const validatePasswordStrength = (password: string): {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong' | 'very_strong';
} => {
  const errors: string[] = [];
  let score = 0;

  // Length check
  if (password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  } else if (password.length >= 6) {
    score += 1;
  }

  if (password.length >= 8) {
    score += 1;
  }

  if (password.length >= 12) {
    score += 1;
  }

  // Complexity checks
  if (/[a-z]/.test(password)) score += 1; // lowercase
  if (/[A-Z]/.test(password)) score += 1; // uppercase
  if (/\d/.test(password)) score += 1; // numbers
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1; // special chars

  // Determine strength
  let strength: 'weak' | 'medium' | 'strong' | 'very_strong';
  if (score <= 2) {
    strength = 'weak';
  } else if (score <= 4) {
    strength = 'medium';
  } else if (score <= 6) {
    strength = 'strong';
  } else {
    strength = 'very_strong';
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
};

// ======================
// RANDOM STRING GENERATION
// ======================

/**
 * @desc    Generate random alphanumeric string
 * @param   length - Length of string
 * @returns string - Random string
 */
export const generateRandomString = (length: number = 10): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    result += chars[randomBytes[i] % chars.length];
  }
  
  return result;
};

/**
 * @desc    Generate random numeric string
 * @param   length - Length of string
 * @returns string - Random numeric string
 */
export const generateRandomNumericString = (length: number = 10): string => {
  const chars = '0123456789';
  let result = '';
  
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    result += chars[randomBytes[i] % chars.length];
  }
  
  return result;
};

// ======================
// EXPORT ALL
// ======================

export default {
  hashPassword,
  comparePassword,
  generateOTP,
  generateSecureOTP,
  generateRandomToken,
  generateURLSafeToken,
  generateCouponCode,
  generateSankirtanReferenceNumber,
  encrypt,
  decrypt,
  generateMD5Hash,
  generateSHA256Hash,
  generateHMAC,
  verifyHMAC,
  generateUUID,
  validatePasswordStrength,
  generateRandomString,
  generateRandomNumericString,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Hash password during registration:
 *    import { hashPassword } from '../utils/hash';
 *    
 *    const hashedPassword = await hashPassword(req.body.password);
 *    const user = await User.create({
 *      email: req.body.email,
 *      password: hashedPassword,
 *    });
 * 
 * 2. Compare password during login:
 *    import { comparePassword } from '../utils/hash';
 *    
 *    const user = await User.findOne({ email: req.body.email });
 *    const isMatch = await comparePassword(req.body.password, user.password);
 *    
 *    if (!isMatch) {
 *      throw new AppError('Invalid credentials', 401);
 *    }
 * 
 * 3. Generate OTP:
 *    import { generateSecureOTP } from '../utils/hash';
 *    
 *    const otp = generateSecureOTP(6); // "123456"
 *    user.otp = otp;
 *    user.otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes
 *    await user.save();
 * 
 * 4. Generate coupon code:
 *    import { generateCouponCode } from '../utils/hash';
 *    
 *    const couponCode = generateCouponCode(); // "ISK-ABC123-XYZ789"
 *    const coupon = await Coupon.create({
 *      couponCode,
 *      user: req.user.id,
 *      festival: festivalId,
 *    });
 * 
 * 5. Generate sankirtan reference:
 *    import { generateSankirtanReferenceNumber } from '../utils/hash';
 *    
 *    const refNumber = generateSankirtanReferenceNumber(); // "SK-ABC123-XYZ"
 * 
 * 6. Encrypt sensitive data:
 *    import { encrypt, decrypt } from '../utils/hash';
 *    
 *    // Encrypt
 *    const encryptedData = encrypt('sensitive information');
 *    await Data.create({ encrypted: encryptedData });
 *    
 *    // Decrypt
 *    const data = await Data.findById(id);
 *    const decrypted = decrypt(data.encrypted);
 * 
 * 7. Generate reset token:
 *    import { generateRandomToken } from '../utils/hash';
 *    
 *    const resetToken = generateRandomToken(32);
 *    user.resetPasswordToken = resetToken;
 *    user.resetPasswordExpiry = Date.now() + 3600000; // 1 hour
 *    await user.save();
 * 
 * 8. Validate password strength:
 *    import { validatePasswordStrength } from '../utils/hash';
 *    
 *    const validation = validatePasswordStrength(req.body.password);
 *    
 *    if (!validation.isValid) {
 *      throw new AppError(validation.errors.join(', '), 400);
 *    }
 *    
 *    console.log(validation.strength); // "weak", "medium", "strong", "very_strong"
 * 
 * 9. Generate HMAC for Razorpay signature:
 *    import { generateHMAC, verifyHMAC } from '../utils/hash';
 *    
 *    // Generate signature
 *    const signature = generateHMAC(
 *      `${orderId}|${paymentId}`,
 *      process.env.RAZORPAY_KEY_SECRET!
 *    );
 *    
 *    // Verify signature
 *    const isValid = verifyHMAC(
 *      `${orderId}|${paymentId}`,
 *      receivedSignature,
 *      process.env.RAZORPAY_KEY_SECRET!
 *    );
 * 
 * 10. Generate UUID:
 *     import { generateUUID } from '../utils/hash';
 *     
 *     const id = generateUUID(); // "550e8400-e29b-41d4-a716-446655440000"
 * 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Install dependencies:
 *    npm install bcryptjs
 *    npm install --save-dev @types/bcryptjs
 * 
 * 2. Add to .env (for encryption):
 *    ENCRYPTION_KEY=your_64_character_hex_key_here
 *    
 *    Generate key:
 *    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
 * 
 * 
 * BCRYPT SALT ROUNDS:
 * 
 * - 10 rounds: ~100ms (default, good for most apps)
 * - 12 rounds: ~300ms (more secure, slower)
 * - 14 rounds: ~1000ms (very secure, very slow)
 * 
 * Rule of thumb: Use 10 for normal security, 12+ for high security
 * 
 * 
 * PASSWORD HASHING FLOW:
 * 
 * Registration:
 * 1. User sends plain password
 * 2. Backend hashes with bcrypt
 * 3. Store hashed password in database
 * 4. NEVER store plain passwords!
 * 
 * Login:
 * 1. User sends plain password
 * 2. Backend retrieves hashed password from DB
 * 3. Compare plain password with hash using bcrypt
 * 4. Return success/failure
 * 
 * 
 * OTP GENERATION:
 * 
 * Regular OTP:
 * - Fast
 * - Good for non-critical operations
 * - Use generateOTP()
 * 
 * Secure OTP:
 * - Cryptographically secure
 * - Use for authentication
 * - Use generateSecureOTP()
 * 
 * 
 * ENCRYPTION vs HASHING:
 * 
 * Hashing (one-way):
 * - Cannot be reversed
 * - Use for passwords
 * - Use bcrypt
 * 
 * Encryption (two-way):
 * - Can be decrypted
 * - Use for sensitive data that needs to be retrieved
 * - Use encrypt()/decrypt()
 * 
 * 
 * SECURITY BEST PRACTICES:
 * 
 * ✅ Always hash passwords (never store plain text)
 * ✅ Use bcrypt for passwords (not MD5 or SHA)
 * ✅ Use crypto.randomBytes for secure tokens
 * ✅ Use timing-safe comparison for signatures
 * ✅ Store encryption key in .env
 * ✅ Never log passwords or sensitive data
 * ❌ Don't use MD5 for passwords
 * ❌ Don't use custom encryption for passwords
 * ❌ Don't store encryption key in code
 * ❌ Don't send passwords in emails/SMS
 * 
 * 
 * PERFORMANCE NOTES:
 * 
 * - bcrypt.hash(): ~100ms (async, non-blocking)
 * - bcrypt.compare(): ~100ms (async, non-blocking)
 * - OTP generation: <1ms
 * - Token generation: <1ms
 * - Encryption: ~1ms
 * - Decryption: ~1ms
 * 
 * 
 * COUPON CODE FORMAT:
 * 
 * ISK-ABC123-XYZ789
 * │   │      │
 * │   │      └── Random 8 characters (secure)
 * │   └────────── Timestamp-based 6 characters
 * └────────────── Prefix (ISKCON)
 * 
 * - Always unique
 * - Timestamp prevents duplicates
 * - Random part adds security
 * - Easy to type/scan
 */