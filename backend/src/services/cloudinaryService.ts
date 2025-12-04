import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';

/**
 * Cloudinary Service
 * Handle image uploads to Cloudinary
 */

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
});


interface UploadResult {
  success: boolean;
  url?: string;
  publicId?: string;
  secureUrl?: string;
  error?: string;
}

interface BulkUploadResult {
  success: boolean;
  urls: string[];
  publicIds: string[];
  secureUrls: string[];
  errors: string[];
}

/**
 * @desc    Upload buffer to Cloudinary
 * @param   buffer - File buffer
 * @param   folder - Cloudinary folder
 * @param   publicId - Optional custom public ID
 * @returns Promise<UploadResult>
 */
const uploadToCloudinary = (
  buffer: Buffer,
  folder: string,
  publicId?: string
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        public_id: publicId,
        resource_type: 'image',
        transformation: [
          { quality: 'auto', fetch_format: 'auto' }
        ],
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

/**
 * @desc    Upload single image to Cloudinary
 * @param   buffer - Image buffer
 * @param   fileName - Original file name
 * @param   folder - Cloudinary folder (e.g., 'darshan', 'profiles')
 * @returns Promise<UploadResult>
 */
export const uploadImage = async (
  buffer: Buffer,
  fileName: string,
  folder: string = 'iskcon/uploads'
): Promise<UploadResult> => {
  try {
    // Generate unique public ID
    const timestamp = Date.now();
    const publicId = `${timestamp}-${fileName.replace(/\.[^/.]+$/, '')}`;

    const result = await uploadToCloudinary(buffer, folder, publicId);

    console.log(`✅ Image uploaded to Cloudinary: ${result.public_id}`);

    return {
      success: true,
      url: result.url,
      secureUrl: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error: any) {
    console.error('❌ Error uploading to Cloudinary:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Upload darshan images (10-30 images)
 * @param   files - Array of multer files
 * @returns Promise<BulkUploadResult>
 */
export const uploadDarshanImages = async (
  files: Express.Multer.File[]
): Promise<BulkUploadResult> => {
  try {
    if (!files || files.length === 0) {
      throw new Error('No files provided');
    }

    if (files.length < 10 || files.length > 30) {
      throw new Error('Darshan upload requires 10-30 images');
    }

    const urls: string[] = [];
    const secureUrls: string[] = [];
    const publicIds: string[] = [];
    const errors: string[] = [];

    // Upload all images in parallel
    const uploadPromises = files.map(async (file) => {
      try {
        const result = await uploadImage(
          file.buffer,
          file.originalname,
          'iskcon/darshan'
        );

        if (result.success && result.secureUrl && result.publicId) {
          return {
            success: true,
            url: result.url!,
            secureUrl: result.secureUrl,
            publicId: result.publicId,
          };
        } else {
          return {
            success: false,
            error: `Failed to upload ${file.originalname}: ${result.error}`,
          };
        }
      } catch (error: any) {
        return {
          success: false,
          error: `Error uploading ${file.originalname}: ${error.message}`,
        };
      }
    });

    const results = await Promise.all(uploadPromises);

    // Collect successful uploads
    results.forEach((result) => {
      if (result.success) {
        urls.push(result.url!);
        secureUrls.push(result.secureUrl!);
        publicIds.push(result.publicId!);
      } else {
        errors.push(result.error!);
      }
    });

    console.log(`✅ Uploaded ${secureUrls.length}/${files.length} darshan images to Cloudinary`);

    return {
      success: secureUrls.length > 0,
      urls,
      secureUrls,
      publicIds,
      errors,
    };
  } catch (error: any) {
    console.error('❌ Error uploading darshan images:', error.message);
    return {
      success: false,
      urls: [],
      secureUrls: [],
      publicIds: [],
      errors: [error.message],
    };
  }
};

/**
 * @desc    Upload profile picture
 * @param   buffer - Image buffer
 * @param   fileName - Original file name
 * @param   userId - User ID for naming
 * @returns Promise<UploadResult>
 */
export const uploadProfilePicture = async (
  buffer: Buffer,
  fileName: string,
  userId: string
): Promise<UploadResult> => {
  const publicId = `profile-${userId}`;
  
  try {
    const result = await uploadToCloudinary(
      buffer,
      'iskcon/profiles',
      publicId
    );

    console.log(`✅ Profile picture uploaded: ${result.public_id}`);

    return {
      success: true,
      url: result.url,
      secureUrl: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error: any) {
    console.error('❌ Error uploading profile picture:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Delete image from Cloudinary
 * @param   publicId - Cloudinary public ID (e.g., 'iskcon/darshan/123456-image')
 * @returns Promise<boolean>
 */
export const deleteImage = async (publicId: string): Promise<boolean> => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result === 'ok') {
      console.log(`✅ Image deleted from Cloudinary: ${publicId}`);
      return true;
    } else {
      console.warn(`⚠️ Failed to delete image: ${publicId}`, result);
      return false;
    }
  } catch (error: any) {
    console.error('❌ Error deleting from Cloudinary:', error.message);
    return false;
  }
};

/**
 * @desc    Delete multiple images
 * @param   publicIds - Array of public IDs
 * @returns Promise<number> - Number of successfully deleted images
 */
export const deleteImages = async (publicIds: string[]): Promise<number> => {
  let deletedCount = 0;

  const deletePromises = publicIds.map(async (publicId) => {
    const success = await deleteImage(publicId);
    if (success) deletedCount++;
  });

  await Promise.all(deletePromises);

  console.log(`✅ Deleted ${deletedCount}/${publicIds.length} images from Cloudinary`);
  return deletedCount;
};

/**
 * @desc    Delete image by URL
 * @param   imageUrl - Full Cloudinary URL
 * @returns Promise<boolean>
 */
export const deleteImageByUrl = async (imageUrl: string): Promise<boolean> => {
  try {
    // Extract public_id from URL
    // Format: https://res.cloudinary.com/cloud_name/image/upload/v123456/folder/image.jpg
    const matches = imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.\w+$/);
    
    if (!matches || !matches[1]) {
      throw new Error('Invalid Cloudinary URL format');
    }

    const publicId = matches[1];
    return deleteImage(publicId);
  } catch (error: any) {
    console.error('❌ Error deleting image by URL:', error.message);
    return false;
  }
};

/**
 * @desc    Get image details
 * @param   publicId - Cloudinary public ID
 * @returns Promise<any>
 */
export const getImageDetails = async (publicId: string): Promise<any> => {
  try {
    const result = await cloudinary.api.resource(publicId);
    return result;
  } catch (error: any) {
    console.error('❌ Error getting image details:', error.message);
    return null;
  }
};

/**
 * @desc    Generate transformation URL
 * @param   publicId - Cloudinary public ID
 * @param   width - Width in pixels
 * @param   height - Height in pixels
 * @param   crop - Crop mode (fill, fit, scale, etc.)
 * @returns string - Transformed image URL
 */
export const generateTransformedUrl = (
  publicId: string,
  width: number,
  height: number,
  crop: string = 'fill'
): string => {
  return cloudinary.url(publicId, {
    width: width,
    height: height,
    crop: crop,
    quality: 'auto',
    fetch_format: 'auto',
  });
};

/**
 * @desc    Generate thumbnail
 * @param   publicId - Cloudinary public ID
 * @returns string - Thumbnail URL
 */
export const generateThumbnail = (publicId: string): string => {
  return cloudinary.url(publicId, {
    width: 300,
    height: 300,
    crop: 'fill',
    quality: 'auto',
    fetch_format: 'auto',
  });
};

/**
 * @desc    Check if Cloudinary is configured
 * @returns boolean
 */
export const isCloudinaryConfigured = (): boolean => {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
};

export default {
  uploadImage,
  uploadDarshanImages,
  uploadProfilePicture,
  deleteImage,
  deleteImages,
  deleteImageByUrl,
  getImageDetails,
  generateTransformedUrl,
  generateThumbnail,
  isCloudinaryConfigured,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Upload single image:
 *    import { uploadImage } from '../services/cloudinaryService';
 *    
 *    const result = await uploadImage(
 *      file.buffer,
 *      file.originalname,
 *      'iskcon/events'
 *    );
 *    
 *    if (result.success) {
 *      console.log('Image URL:', result.secureUrl);
 *    }
 * 
 * 2. Upload darshan images (10-30):
 *    import { uploadDarshanImages } from '../services/cloudinaryService';
 *    
 *    const files = req.files as Express.Multer.File[];
 *    const result = await uploadDarshanImages(files);
 *    
 *    if (result.success) {
 *      const imageUrls = result.secureUrls;
 *      // Save URLs to database
 *    }
 * 
 * 3. Upload profile picture:
 *    import { uploadProfilePicture } from '../services/cloudinaryService';
 *    
 *    const result = await uploadProfilePicture(
 *      file.buffer,
 *      file.originalname,
 *      user._id.toString()
 *    );
 *    
 *    if (result.success) {
 *      user.profilePicture = result.secureUrl;
 *      await user.save();
 *    }
 * 
 * 4. Delete image:
 *    import { deleteImage } from '../services/cloudinaryService';
 *    
 *    await deleteImage('iskcon/darshan/123456-image');
 * 
 * 5. Delete by URL:
 *    import { deleteImageByUrl } from '../services/cloudinaryService';
 *    
 *    await deleteImageByUrl(user.profilePicture);
 * 
 * 6. Generate thumbnail:
 *    import { generateThumbnail } from '../services/cloudinaryService';
 *    
 *    const thumbnailUrl = generateThumbnail('iskcon/darshan/123456-image');
 * 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Sign up at Cloudinary:
 *    https://cloudinary.com/
 * 
 * 2. Get your credentials from Dashboard:
 *    - Cloud Name
 *    - API Key
 *    - API Secret
 * 
 * 3. Add to .env:
 *    CLOUDINARY_CLOUD_NAME=your_cloud_name
 *    CLOUDINARY_API_KEY=728853961619867
 *    CLOUDINARY_API_SECRET=aL_G4Xu4tEW8gxczg6FNf1FJejM
 * 
 * 4. Install dependencies:
 *    npm install cloudinary streamifier
 *    npm install --save-dev @types/streamifier
 * 
 * 
 * CLOUDINARY FOLDER STRUCTURE:
 * 
 * iskcon/
 * ├── darshan/
 * │   ├── 1699888888-image1
 * │   ├── 1699888889-image2
 * │   └── ...
 * ├── profiles/
 * │   ├── profile-user123
 * │   └── ...
 * ├── events/
 * └── uploads/
 * 
 */