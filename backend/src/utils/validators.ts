import emailService from '../services/emailService';
import { VALIDATION_PATTERNS } from './constants';

/**
 * Custom Validators
 * Reusable validation functions for common data types
 */

// ======================
// STRING VALIDATORS
// ======================

/**
 * @desc    Check if string is empty or whitespace only
 * @param   value - String to check
 * @returns boolean
 */
export const isEmpty = (value: string): boolean => {
  return !value || value.trim().length === 0;
};

/**
 * @desc    Check if string is not empty
 * @param   value - String to check
 * @returns boolean
 */
export const isNotEmpty = (value: string): boolean => {
  return !isEmpty(value);
};

/**
 * @desc    Check if string length is within range
 * @param   value - String to check
 * @param   min - Minimum length
 * @param   max - Maximum length
 * @returns boolean
 */
export const isLengthBetween = (value: string, min: number, max: number): boolean => {
  const length = value ? value.length : 0;
  return length >= min && length <= max;
};

/**
 * @desc    Check if string matches pattern
 * @param   value - String to check
 * @param   pattern - Regex pattern
 * @returns boolean
 */
export const matchesPattern = (value: string, pattern: RegExp): boolean => {
  return pattern.test(value);
};

// ======================
// EMAIL VALIDATORS
// ======================

/**
 * @desc    Validate email address
 * @param   email - Email address
 * @returns boolean
 */
export const isValidEmail = (email: string): boolean => {
  if (isEmpty(email)) return false;
  return VALIDATION_PATTERNS.EMAIL.test(email.toLowerCase());
};

/**
 * @desc    Check if email domain is valid
 * @param   email - Email address
 * @param   allowedDomains - Array of allowed domains
 * @returns boolean
 */
export const isEmailDomainAllowed = (email: string, allowedDomains: string[]): boolean => {
  if (!isValidEmail(email)) return false;
  
  const domain = email.split('@')[1].toLowerCase();
  return allowedDomains.some(d => domain === d.toLowerCase());
};

// ======================
// PHONE VALIDATORS
// ======================

/**
 * @desc    Validate Indian mobile number
 * @param   mobileNumber - Mobile number
 * @returns boolean
 */
export const isValidMobileNumber = (mobileNumber: string): boolean => {
  if (isEmpty(mobileNumber)) return false;
  return VALIDATION_PATTERNS.MOBILE_NUMBER.test(mobileNumber);
};

/**
 * @desc    Validate phone number with country code
 * @param   phoneNumber - Phone number with country code
 * @returns boolean
 */
export const isValidPhoneWithCountryCode = (phoneNumber: string): boolean => {
  if (isEmpty(phoneNumber)) return false;
  
  // Format: +91 9876543210 or +919876543210
  const cleaned = phoneNumber.replace(/\s+/g, '');
  return /^\+\d{1,4}\d{10}$/.test(cleaned);
};

// ======================
// NUMBER VALIDATORS
// ======================

/**
 * @desc    Check if value is a valid number
 * @param   value - Value to check
 * @returns boolean
 */
export const isValidNumber = (value: any): boolean => {
  return !isNaN(parseFloat(value)) && isFinite(value);
};

/**
 * @desc    Check if number is within range
 * @param   value - Number to check
 * @param   min - Minimum value
 * @param   max - Maximum value
 * @returns boolean
 */
export const isNumberBetween = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

/**
 * @desc    Check if number is positive
 * @param   value - Number to check
 * @returns boolean
 */
export const isPositive = (value: number): boolean => {
  return value > 0;
};

/**
 * @desc    Check if number is non-negative
 * @param   value - Number to check
 * @returns boolean
 */
export const isNonNegative = (value: number): boolean => {
  return value >= 0;
};

/**
 * @desc    Check if number is integer
 * @param   value - Number to check
 * @returns boolean
 */
export const isInteger = (value: number): boolean => {
  return Number.isInteger(value);
};

// ======================
// DATE VALIDATORS
// ======================

/**
 * @desc    Check if date string is valid
 * @param   dateString - Date string
 * @returns boolean
 */
export const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

/**
 * @desc    Check if date is in the past
 * @param   dateString - Date string
 * @returns boolean
 */
export const isPastDate = (dateString: string): boolean => {
  if (!isValidDate(dateString)) return false;
  
  const date = new Date(dateString);
  const now = new Date();
  return date < now;
};

/**
 * @desc    Check if date is in the future
 * @param   dateString - Date string
 * @returns boolean
 */
export const isFutureDate = (dateString: string): boolean => {
  if (!isValidDate(dateString)) return false;
  
  const date = new Date(dateString);
  const now = new Date();
  return date > now;
};

/**
 * @desc    Check if date is today or future
 * @param   dateString - Date string
 * @returns boolean
 */
export const isNotPastDate = (dateString: string): boolean => {
  if (!isValidDate(dateString)) return false;
  
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  
  return date >= today;
};

/**
 * @desc    Check if age is valid (based on date of birth)
 * @param   dateOfBirth - Date of birth
 * @param   minAge - Minimum age
 * @param   maxAge - Maximum age
 * @returns boolean
 */
export const isValidAge = (dateOfBirth: string, minAge: number = 10, maxAge: number = 120): boolean => {
  if (!isValidDate(dateOfBirth)) return false;
  
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  
  return age >= minAge && age <= maxAge;
};

/**
 * @desc    Check if end date is after start date
 * @param   startDate - Start date
 * @param   endDate - End date
 * @returns boolean
 */
export const isEndDateAfterStartDate = (startDate: string, endDate: string): boolean => {
  if (!isValidDate(startDate) || !isValidDate(endDate)) return false;
  
  return new Date(endDate) > new Date(startDate);
};

// ======================
// TIME VALIDATORS
// ======================

/**
 * @desc    Validate time format (HH:MM)
 * @param   time - Time string
 * @returns boolean
 */
export const isValidTime = (time: string): boolean => {
  if (isEmpty(time)) return false;
  return VALIDATION_PATTERNS.TIME_HH_MM.test(time);
};

/**
 * @desc    Check if time is after another time
 * @param   time1 - First time (HH:MM)
 * @param   time2 - Second time (HH:MM)
 * @returns boolean
 */
export const isTimeAfter = (time1: string, time2: string): boolean => {
  if (!isValidTime(time1) || !isValidTime(time2)) return false;
  
  const [hours1, minutes1] = time1.split(':').map(Number);
  const [hours2, minutes2] = time2.split(':').map(Number);
  
  const totalMinutes1 = hours1 * 60 + minutes1;
  const totalMinutes2 = hours2 * 60 + minutes2;
  
  return totalMinutes1 > totalMinutes2;
};

// ======================
// LOCATION VALIDATORS
// ======================

/**
 * @desc    Validate latitude
 * @param   latitude - Latitude value
 * @returns boolean
 */
export const isValidLatitude = (latitude: number): boolean => {
  return isValidNumber(latitude) && latitude >= -90 && latitude <= 90;
};

/**
 * @desc    Validate longitude
 * @param   longitude - Longitude value
 * @returns boolean
 */
export const isValidLongitude = (longitude: number): boolean => {
  return isValidNumber(longitude) && longitude >= -180 && longitude <= 180;
};

/**
 * @desc    Validate coordinates
 * @param   latitude - Latitude value
 * @param   longitude - Longitude value
 * @returns boolean
 */
export const isValidCoordinates = (latitude: number, longitude: number): boolean => {
  return isValidLatitude(latitude) && isValidLongitude(longitude);
};

/**
 * @desc    Validate Indian pincode
 * @param   pincode - Pincode
 * @returns boolean
 */
export const isValidPincode = (pincode: string): boolean => {
  if (isEmpty(pincode)) return false;
  return VALIDATION_PATTERNS.PINCODE.test(pincode);
};

// ======================
// MONGODB VALIDATORS
// ======================

/**
 * @desc    Validate MongoDB ObjectId
 * @param   id - ObjectId string
 * @returns boolean
 */
export const isValidObjectId = (id: string): boolean => {
  if (isEmpty(id)) return false;
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * @desc    Validate array of ObjectIds
 * @param   ids - Array of ObjectId strings
 * @returns boolean
 */
export const isValidObjectIdArray = (ids: string[]): boolean => {
  if (!Array.isArray(ids) || ids.length === 0) return false;
  return ids.every(id => isValidObjectId(id));
};

// ======================
// URL VALIDATORS
// ======================

/**
 * @desc    Validate URL
 * @param   url - URL string
 * @returns boolean
 */
export const isValidURL = (url: string): boolean => {
  if (isEmpty(url)) return false;
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * @desc    Validate URL slug
 * @param   slug - URL slug
 * @returns boolean
 */
export const isValidSlug = (slug: string): boolean => {
  if (isEmpty(slug)) return false;
  return VALIDATION_PATTERNS.URL_SLUG.test(slug);
};

/**
 * @desc    Validate YouTube video ID
 * @param   videoId - YouTube video ID
 * @returns boolean
 */
export const isValidYouTubeVideoId = (videoId: string): boolean => {
  if (isEmpty(videoId)) return false;
  return VALIDATION_PATTERNS.YOUTUBE_VIDEO_ID.test(videoId);
};

// ======================
// APP-SPECIFIC VALIDATORS
// ======================

/**
 * @desc    Validate coupon code format
 * @param   couponCode - Coupon code
 * @returns boolean
 */
export const isValidCouponCode = (couponCode: string): boolean => {
  if (isEmpty(couponCode)) return false;
  return VALIDATION_PATTERNS.COUPON_CODE.test(couponCode);
};

/**
 * @desc    Validate Bhagavad Gita verse ID
 * @param   verseId - Verse ID (e.g., BG_2.47)
 * @returns boolean
 */
export const isValidVerseId = (verseId: string): boolean => {
  if (isEmpty(verseId)) return false;
  return VALIDATION_PATTERNS.VERSE_ID.test(verseId);
};

/**
 * @desc    Validate rating (1-5)
 * @param   rating - Rating value
 * @returns boolean
 */
export const isValidRating = (rating: number): boolean => {
  return isInteger(rating) && rating >= 1 && rating <= 5;
};

/**
 * @desc    Validate ISBN
 * @param   isbn - ISBN number
 * @returns boolean
 */
export const isValidISBN = (isbn: string): boolean => {
  if (isEmpty(isbn)) return false;
  
  // Remove hyphens and spaces
  const cleaned = isbn.replace(/[-\s]/g, '');
  
  // ISBN-10 or ISBN-13
  return /^(?:\d{9}[\dX]|\d{13})$/.test(cleaned);
};

// ======================
// ARRAY VALIDATORS
// ======================

/**
 * @desc    Check if array is not empty
 * @param   arr - Array to check
 * @returns boolean
 */
export const isNonEmptyArray = (arr: any[]): boolean => {
  return Array.isArray(arr) && arr.length > 0;
};

/**
 * @desc    Check if array length is within range
 * @param   arr - Array to check
 * @param   min - Minimum length
 * @param   max - Maximum length
 * @returns boolean
 */
export const isArrayLengthBetween = (arr: any[], min: number, max: number): boolean => {
  if (!Array.isArray(arr)) return false;
  return arr.length >= min && arr.length <= max;
};

/**
 * @desc    Check if all array items are unique
 * @param   arr - Array to check
 * @returns boolean
 */
export const hasUniqueItems = (arr: any[]): boolean => {
  if (!Array.isArray(arr)) return false;
  return new Set(arr).size === arr.length;
};

// ======================
// FILE VALIDATORS
// ======================

/**
 * @desc    Validate file size
 * @param   sizeInBytes - File size in bytes
 * @param   maxSizeInMB - Maximum size in MB
 * @returns boolean
 */
export const isValidFileSize = (sizeInBytes: number, maxSizeInMB: number): boolean => {
  const maxBytes = maxSizeInMB * 1024 * 1024;
  return sizeInBytes <= maxBytes;
};

/**
 * @desc    Validate file type
 * @param   mimeType - File MIME type
 * @param   allowedTypes - Array of allowed MIME types
 * @returns boolean
 */
export const isValidFileType = (mimeType: string, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(mimeType.toLowerCase());
};

/**
 * @desc    Validate image file
 * @param   mimeType - File MIME type
 * @returns boolean
 */
export const isValidImageFile = (mimeType: string): boolean => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  return isValidFileType(mimeType, allowedTypes);
};

// ======================
// PASSWORD VALIDATORS
// ======================

/**
 * @desc    Check if password meets minimum requirements
 * @param   password - Password string
 * @param   minLength - Minimum length (default: 6)
 * @returns boolean
 */
export const isValidPassword = (password: string, minLength: number = 6): boolean => {
  return isNotEmpty(password) && password.length >= minLength;
};

/**
 * @desc    Check if password is strong
 * @param   password - Password string
 * @returns boolean
 */
export const isStrongPassword = (password: string): boolean => {
  if (password.length < 8) return false;
  
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return hasLowercase && hasUppercase && hasNumber && hasSpecialChar;
};

// ======================
// ENUM VALIDATORS
// ======================

/**
 * @desc    Check if value is in enum
 * @param   value - Value to check
 * @param   enumObj - Enum object
 * @returns boolean
 */
export const isInEnum = (value: any, enumObj: object): boolean => {
  return Object.values(enumObj).includes(value);
};

// ======================
// OBJECT VALIDATORS
// ======================

/**
 * @desc    Check if object has required keys
 * @param   obj - Object to check
 * @param   requiredKeys - Array of required keys
 * @returns boolean
 */
export const hasRequiredKeys = (obj: any, requiredKeys: string[]): boolean => {
  if (typeof obj !== 'object' || obj === null) return false;
  return requiredKeys.every(key => key in obj);
};

/**
 * @desc    Check if object is empty
 * @param   obj - Object to check
 * @returns boolean
 */
export const isEmptyObject = (obj: any): boolean => {
  return typeof obj === 'object' && obj !== null && Object.keys(obj).length === 0;
};

// ======================
// COMPOSITE VALIDATORS
// ======================

/**
 * @desc    Validate complete address
 * @param   address - Address object
 * @returns object - Validation result
 */
export const validateAddress = (address: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!address || typeof address !== 'object') {
    errors.push('Address is required');
    return { valid: false, errors };
  }
  
  if (isEmpty(address.line1)) {
    errors.push('Address line 1 is required');
  }
  
  if (isEmpty(address.city)) {
    errors.push('City is required');
  }
  
  if (isEmpty(address.state)) {
    errors.push('State is required');
  }
  
  if (isEmpty(address.pincode)) {
    errors.push('Pincode is required');
  } else if (!isValidPincode(address.pincode)) {
    errors.push('Invalid pincode format');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * @desc    Validate user profile data
 * @param   profile - Profile object
 * @returns object - Validation result
 */
export const validateUserProfile = (profile: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (isEmpty(profile.fullName)) {
    errors.push('Full name is required');
  } else if (!isLengthBetween(profile.fullName, 2, 100)) {
    errors.push('Full name must be between 2 and 100 characters');
  }
  
  if (profile.email && !isValidEmail(profile.email)) {
    errors.push('Invalid email format');
  }
  
  if (profile.mobileNumber && !isValidMobileNumber(profile.mobileNumber)) {
    errors.push('Invalid mobile number');
  }
  
  if (profile.dateOfBirth && !isValidAge(profile.dateOfBirth, 10, 120)) {
    errors.push('Age must be between 10 and 120 years');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
};

// ======================
// EXPORT ALL
// ======================

export default {
  isEmpty,
  isNotEmpty,
  isLengthBetween,
  matchesPattern,
  isValidEmail,
  isEmailDomainAllowed,
  isValidMobileNumber,
  isValidPhoneWithCountryCode,
  isValidNumber,
  isNumberBetween,
  isPositive,
  isNonNegative,
  isInteger,
  isValidDate,
  isPastDate,
  isFutureDate,
  isNotPastDate,
  isValidAge,
  isEndDateAfterStartDate,
  isValidTime,
  isTimeAfter,
  isValidLatitude,
  isValidLongitude,
  isValidCoordinates,
  isValidPincode,
  isValidObjectId,
  isValidObjectIdArray,
  isValidURL,
  isValidSlug,
  isValidYouTubeVideoId,
  isValidCouponCode,
  isValidVerseId,
  isValidRating,
  isValidISBN,
  isNonEmptyArray,
  isArrayLengthBetween,
  hasUniqueItems,
  isValidFileSize,
  isValidFileType,
  isValidImageFile,
  isValidPassword,
  isStrongPassword,
  isInEnum,
  hasRequiredKeys,
  isEmptyObject,
  validateAddress,
  validateUserProfile,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Validate email:
 *    import { isValidEmail } from '../utils/validators';
 *    
 *    if (!isValidEmail(req.body.email)) {
 *      throw new AppError('Invalid email format', 400);
 *    }
 * 
 * 2. Validate mobile number:
 *    import { isValidMobileNumber } from '../utils/validators';
 *    
 *    if (!isValidMobileNumber(req.body.mobileNumber)) {
 *      throw new AppError('Invalid mobile number', 400);
 *    }
 * 
 * 3. Validate age:
 *    import { isValidAge } from '../utils/validators';
 *    
 *    if (!isValidAge(req.body.dateOfBirth, 10, 120)) {
 *      throw new AppError('Age must be between 10 and 120 years', 400);
 *    }
 * 
 * 4. Validate coordinates:
 *    import { isValidCoordinates } from '../utils/validators';
 *    
 *    const { latitude, longitude } = req.body;
 *    if (!isValidCoordinates(latitude, longitude)) {
 *      throw new AppError('Invalid coordinates', 400);
 *    }
 * 
 * 5. Validate address:
 *    import { validateAddress } from '../utils/validators';
 *    
 *    const validation = validateAddress(req.body.address);
 *    if (!validation.valid) {
 *      throw new AppError(validation.errors.join(', '), 400);
 *    }
 * 
 * 6. Validate coupon code:
 *    import { isValidCouponCode } from '../utils/validators';
 *    
 *    if (!isValidCouponCode(req.body.couponCode)) {
 *      throw new AppError('Invalid coupon code format', 400);
 *    }
 * 
 * 7. Validate file upload:
 *    import { isValidImageFile, isValidFileSize } from '../utils/validators';
 *    
 *    if (!isValidImageFile(file.mimetype)) {
 *      throw new AppError('Invalid file type. Only images allowed', 400);
 *    }
 *    
 *    if (!isValidFileSize(file.size, 5)) {
 *      throw new AppError('File too large. Maximum 5MB', 400);
 *    }
 * 
 * 8. Validate darshan images:
 *    import { isArrayLengthBetween } from '../utils/validators';
 *    
 *    if (!isArrayLengthBetween(files, 10, 30)) {
 *      throw new AppError('Darshan requires 10-30 images', 400);
 *    }
 * 
 * 9. Validate enum value:
 *    import { isInEnum } from '../utils/validators';
 *    import { DARSHAN_TYPES } from '../utils/constants';
 *    
 *    if (!isInEnum(req.body.darshanType, DARSHAN_TYPES)) {
 *      throw new AppError('Invalid darshan type', 400);
 *    }
 * 
 * 10. Combine with express-validator:
 *     import { body } from 'express-validator';
 *     import { isValidMobileNumber } from '../utils/validators';
 *     
 *     router.post('/register',
 *       body('mobileNumber').custom(isValidMobileNumber).withMessage('Invalid mobile number'),
 *       validateRequest,
 *       registerController
 *     );
 */