import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';
import { AppError } from './errorHandler';

/**
 * Upload Middleware
 * Multer configuration for file uploads (images, documents)
 */

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads');
const tempDir = path.join(uploadsDir, 'temp');
const darshanDir = path.join(uploadsDir, 'darshan');
const profilesDir = path.join(uploadsDir, 'profiles');
const documentsDir = path.join(uploadsDir, 'documents');

// Ensure directories exist
[uploadsDir, tempDir, darshanDir, profilesDir, documentsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

/**
 * Multer disk storage configuration
 */
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    // Determine destination based on field name
    let destination = tempDir;

    if (file.fieldname === 'images' || file.fieldname === 'image') {
      destination = darshanDir;
    } else if (file.fieldname === 'profilePicture') {
      destination = profilesDir;
    } else if (file.fieldname === 'document') {
      destination = documentsDir;
    }

    cb(null, destination);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
    cb(null, filename);
  },
});

/**
 * Multer memory storage (for Firebase upload)
 */
const memoryStorage = multer.memoryStorage();

/**
 * File filter for images
 */
const imageFileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Allowed image types
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        'Invalid file type. Only JPEG, JPG, PNG, GIF, and WEBP are allowed.',
        400
      )
    );
  }
};

/**
 * File filter for documents
 */
const documentFileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Allowed document types
  const allowedTypes = /pdf|doc|docx|txt/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = /pdf|msword|wordprocessingml|text/.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        'Invalid file type. Only PDF, DOC, DOCX, and TXT are allowed.',
        400
      )
    );
  }
};

/**
 * Multer configuration for single image upload
 * Max size: 5MB
 */
export const uploadSingleImage = multer({
  storage: memoryStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
}).single('image');

/**
 * Multer configuration for multiple images (darshan upload)
 * Min: 10 images, Max: 30 images
 * Max size per file: 10MB
 */
export const uploadMultipleImages = multer({
  storage: memoryStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 30, // Maximum 30 files
  },
}).array('images', 30);

/**
 * Multer configuration for profile picture
 * Max size: 2MB
 */
export const uploadProfilePicture = multer({
  storage: memoryStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB
  },
}).single('profilePicture');

/**
 * Multer configuration for document upload
 * Max size: 10MB
 */
export const uploadDocument = multer({
  storage: memoryStorage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
}).single('document');

/**
 * Multer configuration for mixed file types
 */
export const uploadMixed = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
  },
}).fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 30 },
  { name: 'document', maxCount: 1 },
  { name: 'profilePicture', maxCount: 1 },
]);

/**
 * Validate darshan image count (10-30 images)
 */
export const validateDarshanImages = (
  req: Request,
  res: any,
  next: any
): void => {
  const files = req.files as Express.Multer.File[];

  if (!files || files.length < 10) {
    throw new AppError(
      'Minimum 10 images required for darshan upload.',
      400
    );
  }

  if (files.length > 30) {
    throw new AppError(
      'Maximum 30 images allowed for darshan upload.',
      400
    );
  }

  next();
};

/**
 * Clean up uploaded files (for error cases)
 */
export const cleanupFiles = (files: Express.Multer.File[]): void => {
  if (!files || files.length === 0) return;

  files.forEach((file) => {
    if (file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  });
};

/**
 * Clean up single file
 */
export const cleanupFile = (file: Express.Multer.File): void => {
  if (file && file.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }
};

/**
 * Get file extension
 */
export const getFileExtension = (filename: string): string => {
  return path.extname(filename).toLowerCase().substring(1);
};

/**
 * Get file size in MB
 */
export const getFileSizeInMB = (bytes: number): string => {
  return (bytes / (1024 * 1024)).toFixed(2);
};

/**
 * Validate file size
 */
export const validateFileSize = (
  file: Express.Multer.File,
  maxSizeMB: number
): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

/**
 * Validate image dimensions (optional)
 */
export const validateImageDimensions = async (
  file: Express.Multer.File,
  minWidth: number,
  minHeight: number
): Promise<boolean> => {
  // This would require sharp or jimp library
  // For now, return true
  return true;
};

export default {
  uploadSingleImage,
  uploadMultipleImages,
  uploadProfilePicture,
  uploadDocument,
  uploadMixed,
  validateDarshanImages,
  cleanupFiles,
  cleanupFile,
  getFileExtension,
  getFileSizeInMB,
  validateFileSize,
  validateImageDimensions,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Single Image Upload:
 *    import { uploadSingleImage } from '../middleware/upload';
 *    router.post('/upload', auth, uploadSingleImage, uploadController);
 * 
 * 2. Multiple Images (Darshan):
 *    import { uploadMultipleImages, validateDarshanImages } from '../middleware/upload';
 *    router.post('/darshan/upload', 
 *      auth, 
 *      adminOnly,
 *      uploadMultipleImages, 
 *      validateDarshanImages,
 *      uploadDarshan
 *    );
 * 
 * 3. Profile Picture:
 *    import { uploadProfilePicture } from '../middleware/upload';
 *    router.put('/profile/picture', auth, uploadProfilePicture, updateProfilePicture);
 * 
 * 4. Document Upload:
 *    import { uploadDocument } from '../middleware/upload';
 *    router.post('/document', auth, uploadDocument, uploadDocumentController);
 * 
 * 5. Access uploaded files in controller:
 *    export const uploadDarshan = async (req, res, next) => {
 *      const files = req.files as Express.Multer.File[];
 *      
 *      // Files are in memory (buffer)
 *      files.forEach(file => {
 *        console.log(file.originalname);
 *        console.log(file.mimetype);
 *        console.log(file.size);
 *        console.log(file.buffer); // Use this to upload to Firebase
 *      });
 *    };
 * 
 * 6. Single file in controller:
 *    export const uploadProfile = async (req, res, next) => {
 *      const file = req.file as Express.Multer.File;
 *      
 *      if (!file) {
 *        throw new AppError('No file uploaded', 400);
 *      }
 *      
 *      // Upload to Firebase using file.buffer
 *      const imageUrl = await uploadToFirebase(file.buffer, file.originalname);
 *    };
 * 
 * 7. Cleanup files on error:
 *    import { cleanupFiles } from '../middleware/upload';
 *    
 *    try {
 *      // Upload logic
 *    } catch (error) {
 *      cleanupFiles(req.files as Express.Multer.File[]);
 *      throw error;
 *    }
 * 
 * 
 * FILE STRUCTURE:
 * 
 * uploads/
 * ├── temp/           # Temporary files
 * ├── darshan/        # Darshan images
 * ├── profiles/       # Profile pictures
 * └── documents/      # Documents
 * 
 * 
 * MULTER FILE OBJECT:
 * 
 * {
 *   fieldname: 'image',
 *   originalname: 'darshan.jpg',
 *   encoding: '7bit',
 *   mimetype: 'image/jpeg',
 *   buffer: <Buffer ...>,     // When using memoryStorage
 *   size: 1234567,            // Size in bytes
 * }
 * 
 * 
 * ERROR RESPONSES:
 * 
 * File too large:
 * {
 *   "success": false,
 *   "message": "File too large. Maximum size is 10MB."
 * }
 * 
 * Invalid file type:
 * {
 *   "success": false,
 *   "message": "Invalid file type. Only JPEG, JPG, PNG, GIF, and WEBP are allowed."
 * }
 * 
 * Too many files:
 * {
 *   "success": false,
 *   "message": "Too many files. Maximum is 30 files."
 * }
 * 
 * Not enough images (darshan):
 * {
 *   "success": false,
 *   "message": "Minimum 10 images required for darshan upload."
 * }
 * 
 * 
 * ALLOWED FILE TYPES:
 * 
 * Images:
 * - JPEG (.jpg, .jpeg)
 * - PNG (.png)
 * - GIF (.gif)
 * - WEBP (.webp)
 * 
 * Documents:
 * - PDF (.pdf)
 * - Word (.doc, .docx)
 * - Text (.txt)
 * 
 * 
 * FILE SIZE LIMITS:
 * 
 * - Single Image: 5MB
 * - Profile Picture: 2MB
 * - Darshan Images: 10MB per file (10-30 files)
 * - Documents: 10MB
 * 
 * EXTENSION HELPERS:
 * 
 * - getFileExtension(filename: string): string
 * - getFileSizeInMB(bytes: number): string
 * - validateFileSize(file: Express.Multer.File, maxSizeMB: number): boolean
 * - validateImageDimensions(file: Express.Multer.File, minWidth: number, minHeight: number): Promise<boolean>
 */