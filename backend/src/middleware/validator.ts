import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationError } from 'express-validator';
import { AppError } from './errorHandler';

/**
 * Validator Middleware
 * Handles express-validator validation results and formats errors
 */

/**
 * @desc    Validate request and return formatted errors
 * @usage   Add after express-validator chains in routes
 */
export const validateRequest = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((error: ValidationError) => {
      if (error.type === 'field') {
        return {
          field: error.path,
          message: error.msg,
          value: error.value,
        };
      }
      return {
        message: error.msg,
      };
    });

    // Get first error message for simple error response
    const firstError = errors.array()[0];
    const errorMessage = 
      firstError.type === 'field' 
        ? `${firstError.path}: ${firstError.msg}` 
        : firstError.msg;

    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
      error: errorMessage,
    });
    return;
  }

  next();
};

/**
 * @desc    Strict validation - throws AppError instead of sending response
 * @usage   Use when you want error handler to format the response
 */
export const strictValidate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((error: ValidationError) => {
      if (error.type === 'field') {
        return {
          field: error.path,
          message: error.msg,
          value: error.value,
        };
      }
      return {
        message: error.msg,
      };
    });

    const firstError = errors.array()[0];
    const errorMessage = 
      firstError.type === 'field' 
        ? `${firstError.path}: ${firstError.msg}` 
        : firstError.msg;

    throw new AppError(errorMessage, 400);
  }

  next();
};

/**
 * @desc    Sanitize request body, query, and params
 * @usage   Add before validation chains
 */
export const sanitizeInput = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Trim all string values in body
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    });
  }

  // Trim all string values in query
  if (req.query && typeof req.query === 'object') {
    Object.keys(req.query).forEach((key) => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = (req.query[key] as string).trim();
      }
    });
  }

  // Trim all string values in params
  if (req.params && typeof req.params === 'object') {
    Object.keys(req.params).forEach((key) => {
      if (typeof req.params[key] === 'string') {
        req.params[key] = req.params[key].trim();
      }
    });
  }

  next();
};

/**
 * @desc    Custom validator: Check if MongoDB ObjectId is valid
 */
export const isValidObjectId = (value: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(value);
};

/**
 * @desc    Custom validator: Check if mobile number is valid (Indian)
 */
export const isValidMobileNumber = (value: string): boolean => {
  return /^[6-9]\d{9}$/.test(value);
};

/**
 * @desc    Custom validator: Check if pincode is valid (Indian)
 */
export const isValidPincode = (value: string): boolean => {
  return /^\d{6}$/.test(value);
};

/**
 * @desc    Custom validator: Check if date is not in past
 */
export const isNotPastDate = (value: string): boolean => {
  const inputDate = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return inputDate >= today;
};

/**
 * @desc    Custom validator: Check if date is in future
 */
export const isFutureDate = (value: string): boolean => {
  const inputDate = new Date(value);
  const now = new Date();
  return inputDate > now;
};

/**
 * @desc    Custom validator: Check if end date is after start date
 */
export const isEndDateAfterStartDate = (
  endDate: string,
  { req }: { req: Request }
): boolean => {
  const startDate = req.body.startDate;
  if (!startDate) return true;
  return new Date(endDate) > new Date(startDate);
};

/**
 * @desc    Custom validator: Check if age is between min and max
 */
export const isValidAge = (
  dateOfBirth: string,
  min: number = 10,
  max: number = 120
): boolean => {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  
  return age >= min && age <= max;
};

/**
 * @desc    Custom validator: Check if time is in HH:MM format
 */
export const isValidTimeFormat = (value: string): boolean => {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
};

/**
 * @desc    Custom validator: Check if coupon code format is valid
 */
export const isValidCouponCode = (value: string): boolean => {
  return /^ISK-[A-Z0-9]{6}-[A-Z0-9]{8}$/.test(value);
};

/**
 * @desc    Custom validator: Check if verse ID format is valid (BG_X.Y)
 */
export const isValidVerseId = (value: string): boolean => {
  return /^BG_\d{1,2}\.\d{1,3}$/.test(value);
};

/**
 * @desc    Custom validator: Check if YouTube video ID is valid
 */
export const isValidYouTubeVideoId = (value: string): boolean => {
  return /^[A-Za-z0-9_-]{11}$/.test(value);
};

/**
 * @desc    Custom validator: Check if URL slug is valid
 */
export const isValidSlug = (value: string): boolean => {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
};

/**
 * @desc    Custom validator: Check if coordinates are valid
 */
export const isValidLatitude = (value: number): boolean => {
  return value >= -90 && value <= 90;
};

export const isValidLongitude = (value: number): boolean => {
  return value >= -180 && value <= 180;
};

/**
 * @desc    Custom validator: Check if rating is valid (1-5)
 */
export const isValidRating = (value: number): boolean => {
  return value >= 1 && value <= 5;
};

/**
 * @desc    Custom validator: Check if ISBN is valid
 */
export const isValidISBN = (value: string): boolean => {
  // ISBN-10 or ISBN-13 format
  return /^(?:\d{9}[\dX]|\d{13})$/.test(value.replace(/-/g, ''));
};

/**
 * @desc    Custom validator: Check if country code is valid (+XX to +XXXX)
 */
export const isValidCountryCode = (value: string): boolean => {
  return /^\+\d{1,4}$/.test(value);
};

/**
 * @desc    Custom validator: Check if array has minimum length
 */
export const hasMinLength = (arr: any[], min: number): boolean => {
  return Array.isArray(arr) && arr.length >= min;
};

/**
 * @desc    Custom validator: Check if array has maximum length
 */
export const hasMaxLength = (arr: any[], max: number): boolean => {
  return Array.isArray(arr) && arr.length <= max;
};

/**
 * @desc    Custom validator: Check if value is in enum
 */
export const isInEnum = (value: string, enumObj: object): boolean => {
  return Object.values(enumObj).includes(value);
};

/**
 * @desc    Format validation errors for API response
 */
export const formatValidationErrors = (errors: ValidationError[]) => {
  return errors.map((error) => {
    if (error.type === 'field') {
      return {
        field: error.path,
        message: error.msg,
        value: error.value,
      };
    }
    return {
      message: error.msg,
    };
  });
};

/**
 * @desc    Check if request has required fields
 */
export const requireFields = (...fields: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const missing: string[] = [];

    fields.forEach((field) => {
      if (!req.body[field]) {
        missing.push(field);
      }
    });

    if (missing.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missingFields: missing,
      });
      return;
    }

    next();
  };
};

export default {
  validateRequest,
  strictValidate,
  sanitizeInput,
  isValidObjectId,
  isValidMobileNumber,
  isValidPincode,
  isNotPastDate,
  isFutureDate,
  isEndDateAfterStartDate,
  isValidAge,
  isValidTimeFormat,
  isValidCouponCode,
  isValidVerseId,
  isValidYouTubeVideoId,
  isValidSlug,
  isValidLatitude,
  isValidLongitude,
  isValidRating,
  isValidISBN,
  isValidCountryCode,
  hasMinLength,
  hasMaxLength,
  isInEnum,
  formatValidationErrors,
  requireFields,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Basic validation in routes:
 *    import { body } from 'express-validator';
 *    import { validateRequest } from '../middleware/validator';
 *    
 *    router.post('/register',
 *      body('fullName').notEmpty().withMessage('Name is required'),
 *      body('mobileNumber').isMobilePhone('en-IN'),
 *      validateRequest,
 *      registerController
 *    );
 * 
 * 2. Using custom validators:
 *    import { body } from 'express-validator';
 *    import { validateRequest, isValidMobileNumber } from '../middleware/validator';
 *    
 *    router.post('/register',
 *      body('mobileNumber').custom(isValidMobileNumber).withMessage('Invalid mobile number'),
 *      validateRequest,
 *      registerController
 *    );
 * 
 * 3. Using strict validation:
 *    import { strictValidate } from '../middleware/validator';
 *    
 *    router.post('/register',
 *      body('email').isEmail(),
 *      strictValidate,  // Throws AppError, handled by errorHandler
 *      registerController
 *    );
 * 
 * 4. Sanitize before validation:
 *    import { sanitizeInput } from '../middleware/validator';
 *    
 *    router.post('/register',
 *      sanitizeInput,  // Trims all string inputs
 *      body('email').isEmail(),
 *      validateRequest,
 *      registerController
 *    );
 * 
 * 5. Complex validation with custom validators:
 *    import { body } from 'express-validator';
 *    import { 
 *      validateRequest, 
 *      isValidAge, 
 *      isEndDateAfterStartDate 
 *    } from '../middleware/validator';
 *    
 *    router.post('/event',
 *      body('startDate').isISO8601(),
 *      body('endDate')
 *        .isISO8601()
 *        .custom(isEndDateAfterStartDate)
 *        .withMessage('End date must be after start date'),
 *      body('dateOfBirth')
 *        .custom((value) => isValidAge(value, 10, 120))
 *        .withMessage('Age must be between 10 and 120'),
 *      validateRequest,
 *      createEventController
 *    );
 * 
 * 6. Validate MongoDB ObjectId:
 *    import { param } from 'express-validator';
 *    import { validateRequest, isValidObjectId } from '../middleware/validator';
 *    
 *    router.get('/users/:id',
 *      param('id').custom(isValidObjectId).withMessage('Invalid user ID'),
 *      validateRequest,
 *      getUserController
 *    );
 * 
 * 7. Validate arrays:
 *    import { body } from 'express-validator';
 *    import { validateRequest, hasMinLength, hasMaxLength } from '../middleware/validator';
 *    
 *    router.post('/darshan',
 *      body('images')
 *        .custom((arr) => hasMinLength(arr, 10))
 *        .withMessage('Minimum 10 images required')
 *        .custom((arr) => hasMaxLength(arr, 30))
 *        .withMessage('Maximum 30 images allowed'),
 *      validateRequest,
 *      uploadDarshanController
 *    );
 * 
 * 8. Require specific fields:
 *    import { requireFields } from '../middleware/validator';
 *    
 *    router.post('/register',
 *      requireFields('fullName', 'mobileNumber', 'email'),
 *      registerController
 *    );
 * 
 * 9. Validate coupon code format:
 *    import { body } from 'express-validator';
 *    import { validateRequest, isValidCouponCode } from '../middleware/validator';
 *    
 *    router.post('/validate',
 *      body('couponCode')
 *        .custom(isValidCouponCode)
 *        .withMessage('Invalid coupon code format (ISK-XXXXXX-XXXXXXXX)'),
 *      validateRequest,
 *      validateCouponController
 *    );
 * 
 * 10. Validate Bhagavad Gita verse ID:
 *     import { param } from 'express-validator';
 *     import { validateRequest, isValidVerseId } from '../middleware/validator';
 *     
 *     router.get('/verses/:verseId',
 *       param('verseId')
 *         .custom(isValidVerseId)
 *         .withMessage('Invalid verse ID format (BG_X.Y)'),
 *       validateRequest,
 *       getVerseController
 *     );
 * 
 * 
 * ERROR RESPONSE FORMAT:
 * 
 * {
 *   "success": false,
 *   "message": "Validation failed",
 *   "errors": [
 *     {
 *       "field": "mobileNumber",
 *       "message": "Invalid mobile number",
 *       "value": "123456"
 *     },
 *     {
 *       "field": "email",
 *       "message": "Invalid email format",
 *       "value": "notanemail"
 *     }
 *   ],
 *   "error": "mobileNumber: Invalid mobile number"
 * }
 * 
 * 
 * CUSTOM VALIDATORS AVAILABLE:
 * 
 * - isValidObjectId(value) - MongoDB ObjectId validation
 * - isValidMobileNumber(value) - Indian mobile number (10 digits, starts with 6-9)
 * - isValidPincode(value) - Indian pincode (6 digits)
 * - isNotPastDate(value) - Date is today or future
 * - isFutureDate(value) - Date is in future
 * - isEndDateAfterStartDate(endDate, {req}) - End date after start date
 * - isValidAge(dob, min, max) - Age validation
 * - isValidTimeFormat(value) - HH:MM format
 * - isValidCouponCode(value) - ISK-XXXXXX-XXXXXXXX format
 * - isValidVerseId(value) - BG_X.Y format
 * - isValidYouTubeVideoId(value) - 11 characters
 * - isValidSlug(value) - URL slug format
 * - isValidLatitude(value) - -90 to 90
 * - isValidLongitude(value) - -180 to 180
 * - isValidRating(value) - 1 to 5
 * - isValidISBN(value) - ISBN-10 or ISBN-13
 * - isValidCountryCode(value) - +XX to +XXXX
 * - hasMinLength(arr, min) - Array minimum length
 * - hasMaxLength(arr, max) - Array maximum length
 * - isInEnum(value, enumObj) - Value in enum
 * 
 * 
 * VALIDATION PATTERNS:
 * 
 * Mobile Number (Indian): ^[6-9]\d{9}$
 * Pincode (Indian): ^\d{6}$
 * Time (HH:MM): ^([01]\d|2[0-3]):([0-5]\d)$
 * Coupon Code: ^ISK-[A-Z0-9]{6}-[A-Z0-9]{8}$
 * Verse ID: ^BG_\d{1,2}\.\d{1,3}$
 * YouTube Video ID: ^[A-Za-z0-9_-]{11}$
 * URL Slug: ^[a-z0-9]+(?:-[a-z0-9]+)*$
 * Country Code: ^\+\d{1,4}$
 */