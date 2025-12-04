import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import cloudinary from "cloudinary";


// Cloudinary config
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Storage Service
 * Handle local file storage and management
 */

// Promisify fs methods
const readFileAsync = promisify(fs.readFile);
const writeFileAsync = promisify(fs.writeFile);
const unlinkAsync = promisify(fs.unlink);
const readdirAsync = promisify(fs.readdir);
const statAsync = promisify(fs.stat);
const mkdirAsync = promisify(fs.mkdir);

interface StorageResult {
  success: boolean;
  path?: string;
  error?: string;
}

interface FileInfo {
  name: string;
  path: string;
  size: number;
  extension: string;
  createdAt: Date;
  modifiedAt: Date;
}

// Base storage directory
const STORAGE_BASE = path.join(__dirname, '../../storage');

// Storage directories
const STORAGE_DIRS = {
  temp: path.join(STORAGE_BASE, 'temp'),
  uploads: path.join(STORAGE_BASE, 'uploads'),
  exports: path.join(STORAGE_BASE, 'exports'),
  backups: path.join(STORAGE_BASE, 'backups'),
  logs: path.join(STORAGE_BASE, 'logs'),
  cache: path.join(STORAGE_BASE, 'cache'),
};

/**
 * @desc    Initialize storage directories
 * @returns Promise<void>
 */
export const initializeStorage = async (): Promise<void> => {
  try {
    // Create base storage directory
    if (!fs.existsSync(STORAGE_BASE)) {
      await mkdirAsync(STORAGE_BASE, { recursive: true });
    }

    // Create all subdirectories
    for (const [key, dir] of Object.entries(STORAGE_DIRS)) {
      if (!fs.existsSync(dir)) {
        await mkdirAsync(dir, { recursive: true });
        console.log(`✅ Created storage directory: ${key}`);
      }
    }

    console.log('✅ Storage initialized successfully');
  } catch (error: any) {
    console.error('❌ Error initializing storage:', error.message);
    throw error;
  }
};

/**
 * @desc    Save file to storage
 * @param   buffer - File buffer
 * @param   fileName - File name
 * @param   directory - Storage directory (temp, uploads, etc.)
 * @returns Promise<StorageResult>
 */
export const saveFile = async (
  buffer: Buffer,
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): Promise<StorageResult> => {
  try {
    const dirPath = STORAGE_DIRS[directory];
    const filePath = path.join(dirPath, fileName);

    await writeFileAsync(filePath, buffer);

    console.log(`✅ File saved: ${filePath}`);

    return {
      success: true,
      path: filePath,
    };
  } catch (error: any) {
    console.error('❌ Error saving file:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Read file from storage
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<Buffer | null>
 */
export const readFile = async (
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): Promise<Buffer | null> => {
  try {
    const filePath = path.join(STORAGE_DIRS[directory], fileName);

    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ File not found: ${filePath}`);
      return null;
    }

    const buffer = await readFileAsync(filePath);

    console.log(`✅ File read: ${filePath}`);
    return buffer;
  } catch (error: any) {
    console.error('❌ Error reading file:', error.message);
    return null;
  }
};

/**
 * @desc    Delete file from storage
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<boolean>
 */
export const deleteFile = async (
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): Promise<boolean> => {
  try {
    const filePath = path.join(STORAGE_DIRS[directory], fileName);

    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ File not found: ${filePath}`);
      return false;
    }

    await unlinkAsync(filePath);

    console.log(`✅ File deleted: ${filePath}`);
    return true;
  } catch (error: any) {
    console.error('❌ Error deleting file:', error.message);
    return false;
  }
};

/**
 * @desc    Delete multiple files
 * @param   fileNames - Array of file names
 * @param   directory - Storage directory
 * @returns Promise<number> - Number of files deleted
 */
export const deleteFiles = async (
  fileNames: string[],
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): Promise<number> => {
  let deletedCount = 0;

  for (const fileName of fileNames) {
    const success = await deleteFile(fileName, directory);
    if (success) deletedCount++;
  }

  console.log(`✅ Deleted ${deletedCount}/${fileNames.length} files`);
  return deletedCount;
};

/**
 * @desc    Check if file exists
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns boolean
 */
export const fileExists = (
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): boolean => {
  const filePath = path.join(STORAGE_DIRS[directory], fileName);
  return fs.existsSync(filePath);
};

/**
 * @desc    Get file info
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<FileInfo | null>
 */
export const getFileInfo = async (
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): Promise<FileInfo | null> => {
  try {
    const filePath = path.join(STORAGE_DIRS[directory], fileName);

    if (!fs.existsSync(filePath)) {
      return null;
    }

    const stats = await statAsync(filePath);
    const extension = path.extname(fileName);

    return {
      name: fileName,
      path: filePath,
      size: stats.size,
      extension: extension,
      createdAt: stats.birthtime,
      modifiedAt: stats.mtime,
    };
  } catch (error: any) {
    console.error('❌ Error getting file info:', error.message);
    return null;
  }
};

/**
 * @desc    List files in directory
 * @param   directory - Storage directory
 * @returns Promise<string[]>
 */
export const listFiles = async (
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): Promise<string[]> => {
  try {
    const dirPath = STORAGE_DIRS[directory];
    const files = await readdirAsync(dirPath);

    console.log(`✅ Listed ${files.length} files in ${directory}`);
    return files;
  } catch (error: any) {
    console.error('❌ Error listing files:', error.message);
    return [];
  }
};

/**
 * @desc    Get directory size
 * @param   directory - Storage directory
 * @returns Promise<number> - Size in bytes
 */
export const getDirectorySize = async (
  directory: keyof typeof STORAGE_DIRS = 'uploads'
): Promise<number> => {
  try {
    const dirPath = STORAGE_DIRS[directory];
    const files = await readdirAsync(dirPath);

    let totalSize = 0;

    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stats = await statAsync(filePath);
      if (stats.isFile()) {
        totalSize += stats.size;
      }
    }

    return totalSize;
  } catch (error: any) {
    console.error('❌ Error getting directory size:', error.message);
    return 0;
  }
};

/**
 * @desc    Format file size for display
 * @param   bytes - Size in bytes
 * @returns Formatted string (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * @desc    Clean up old files (older than specified days)
 * @param   directory - Storage directory
 * @param   daysOld - Number of days
 * @returns Promise<number> - Number of files deleted
 */
export const cleanupOldFiles = async (
  directory: keyof typeof STORAGE_DIRS,
  daysOld: number = 7
): Promise<number> => {
  try {
    const dirPath = STORAGE_DIRS[directory];
    const files = await readdirAsync(dirPath);

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    let deletedCount = 0;

    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stats = await statAsync(filePath);

      if (stats.mtime < cutoffDate) {
        await unlinkAsync(filePath);
        deletedCount++;
      }
    }

    console.log(`✅ Cleaned up ${deletedCount} old files from ${directory}`);
    return deletedCount;
  } catch (error: any) {
    console.error('❌ Error cleaning up old files:', error.message);
    return 0;
  }
};

/**
 * @desc    Save JSON data to file
 * @param   data - Data object
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<StorageResult>
 */
export const saveJSON = async (
  data: any,
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'exports'
): Promise<StorageResult> => {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    const buffer = Buffer.from(jsonString, 'utf-8');

    return saveFile(buffer, fileName, directory);
  } catch (error: any) {
    console.error('❌ Error saving JSON:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Read JSON data from file
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<any>
 */
export const readJSON = async (
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'exports'
): Promise<any> => {
  try {
    const buffer = await readFile(fileName, directory);

    if (!buffer) {
      return null;
    }

    const jsonString = buffer.toString('utf-8');
    const data = JSON.parse(jsonString);

    return data;
  } catch (error: any) {
    console.error('❌ Error reading JSON:', error.message);
    return null;
  }
};

/**
 * @desc    Save text to file
 * @param   text - Text content
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<StorageResult>
 */
export const saveText = async (
  text: string,
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'logs'
): Promise<StorageResult> => {
  try {
    const buffer = Buffer.from(text, 'utf-8');
    return saveFile(buffer, fileName, directory);
  } catch (error: any) {
    console.error('❌ Error saving text:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Read text from file
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<string | null>
 */
export const readText = async (
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'logs'
): Promise<string | null> => {
  try {
    const buffer = await readFile(fileName, directory);

    if (!buffer) {
      return null;
    }

    return buffer.toString('utf-8');
  } catch (error: any) {
    console.error('❌ Error reading text:', error.message);
    return null;
  }
};

/**
 * @desc    Append text to file
 * @param   text - Text to append
 * @param   fileName - File name
 * @param   directory - Storage directory
 * @returns Promise<boolean>
 */
export const appendText = async (
  text: string,
  fileName: string,
  directory: keyof typeof STORAGE_DIRS = 'logs'
): Promise<boolean> => {
  try {
    const filePath = path.join(STORAGE_DIRS[directory], fileName);

    fs.appendFileSync(filePath, text + '\n');

    return true;
  } catch (error: any) {
    console.error('❌ Error appending text:', error.message);
    return false;
  }
};

/**
 * @desc    Generate unique file name
 * @param   originalName - Original file name
 * @returns Unique file name
 */
export const generateUniqueFileName = (originalName: string): string => {
  const timestamp = Date.now();
  const random = Math.round(Math.random() * 1e9);
  const extension = path.extname(originalName);
  const nameWithoutExt = path.basename(originalName, extension);
  
  return `${nameWithoutExt}-${timestamp}-${random}${extension}`;
};

/**
 * @desc    Get storage path
 * @param   directory - Storage directory
 * @returns Directory path
 */
export const getStoragePath = (
  directory: keyof typeof STORAGE_DIRS
): string => {
  return STORAGE_DIRS[directory];
};

/**
 * @desc    Get all storage statistics
 * @returns Promise<object>
 */
export const getStorageStatistics = async (): Promise<any> => {
  try {
    const stats: any = {};

    for (const [key, dirPath] of Object.entries(STORAGE_DIRS)) {
      const files = await readdirAsync(dirPath);
      const size = await getDirectorySize(key as keyof typeof STORAGE_DIRS);

      stats[key] = {
        fileCount: files.length,
        size: size,
        sizeFormatted: formatFileSize(size),
      };
    }

    return stats;
  } catch (error: any) {
    console.error('❌ Error getting storage statistics:', error.message);
    return {};
  }
};

/**
 * @desc    Create backup of file
 * @param   fileName - File name
 * @param   sourceDirectory - Source directory
 * @returns Promise<boolean>
 */
export const backupFile = async (
  fileName: string,
  sourceDirectory: keyof typeof STORAGE_DIRS
): Promise<boolean> => {
  try {
    const buffer = await readFile(fileName, sourceDirectory);

    if (!buffer) {
      return false;
    }

    const backupFileName = `backup-${Date.now()}-${fileName}`;
    const result = await saveFile(buffer, backupFileName, 'backups');

    return result.success;
  } catch (error: any) {
    console.error('❌ Error backing up file:', error.message);
    return false;
  }
};

/**
 * @desc    Move file between directories
 * @param   fileName - File name
 * @param   fromDirectory - Source directory
 * @param   toDirectory - Destination directory
 * @returns Promise<boolean>
 */
export const moveFile = async (
  fileName: string,
  fromDirectory: keyof typeof STORAGE_DIRS,
  toDirectory: keyof typeof STORAGE_DIRS
): Promise<boolean> => {
  try {
    const buffer = await readFile(fileName, fromDirectory);

    if (!buffer) {
      return false;
    }

    const saveResult = await saveFile(buffer, fileName, toDirectory);

    if (saveResult.success) {
      await deleteFile(fileName, fromDirectory);
      console.log(`✅ Moved file from ${fromDirectory} to ${toDirectory}`);
      return true;
    }

    return false;
  } catch (error: any) {
    console.error('❌ Error moving file:', error.message);
    return false;
  }
};

/**
 * @desc Upload file to Cloudinary from local path
 * @param filePath - Local path of file
 * @param fileName - File name for Cloudinary
 * @returns Promise<string> - Cloudinary URL
 */
export const uploadToCloudinary = async (
  filePath: string,
  fileName: string
): Promise<string> => {
  try {
    const result = await cloudinary.v2.uploader.upload(filePath, {
      folder: "prachand_uploads",
      public_id: fileName,
      resource_type: "auto", // handles image, video, pdf etc.
    });

    console.log("✅ Uploaded to Cloudinary:", result.secure_url);

    return result.secure_url;
  } catch (error: any) {
    console.error("❌ Error uploading to Cloudinary:", error.message);
    throw new Error("Cloudinary upload failed");
  }
};



/**
 * @desc    Copy file within storage
 * @param   fileName - File name
 * @param   newFileName - New file name
 * @param   directory - Storage directory
 * @returns Promise<boolean>
 */
export const copyFile = async (
  fileName: string,
  newFileName: string,
  directory: keyof typeof STORAGE_DIRS
): Promise<boolean> => {
  try {
    const buffer = await readFile(fileName, directory);

    if (!buffer) {
      return false;
    }

    const result = await saveFile(buffer, newFileName, directory);
    return result.success;
  } catch (error: any) {
    console.error('❌ Error copying file:', error.message);
    return false;
  }
};

export default {
  initializeStorage,
  saveFile,
  readFile,
  deleteFile,
  deleteFiles,
  fileExists,
  getFileInfo,
  listFiles,
  getDirectorySize,
  formatFileSize,
  cleanupOldFiles,
  saveJSON,
  readJSON,
  saveText,
  readText,
  appendText,
  generateUniqueFileName,
  getStoragePath,
  getStorageStatistics,
  backupFile,
  moveFile,
  copyFile,
  uploadToCloudinary,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Initialize storage on server startup:
 *    import { initializeStorage } from '../services/storageService';
 *    
 *    // In server.ts
 *    await initializeStorage();
 * 
 * 2. Save uploaded file temporarily:
 *    import { saveFile, generateUniqueFileName } from '../services/storageService';
 *    
 *    const uniqueName = generateUniqueFileName(file.originalname);
 *    const result = await saveFile(file.buffer, uniqueName, 'temp');
 * 
 * 3. Export data to JSON:
 *    import { saveJSON } from '../services/storageService';
 *    
 *    const users = await User.find();
 *    await saveJSON(users, 'users-export-2025-11-04.json', 'exports');
 * 
 * 4. Save logs:
 *    import { appendText } from '../services/storageService';
 *    
 *    await appendText(
 *      `[${new Date().toISOString()}] User ${userId} generated coupon`,
 *      'coupon-logs.txt',
 *      'logs'
 *    );
 * 
 * 5. Cleanup old temporary files:
 *    import { cleanupOldFiles } from '../services/storageService';
 *    
 *    // Delete temp files older than 24 hours
 *    const deleted = await cleanupOldFiles('temp', 1);
 *    console.log(`Cleaned up ${deleted} temp files`);
 * 
 * 6. Get storage statistics:
 *    import { getStorageStatistics } from '../services/storageService';
 *    
 *    const stats = await getStorageStatistics();
 *    console.log(stats);
 *    // {
 *    //   temp: { fileCount: 5, size: 1024000, sizeFormatted: "1 MB" },
 *    //   uploads: { fileCount: 10, size: 5120000, sizeFormatted: "5 MB" },
 *    //   ...
 *    // }
 * 
 * 7. Backup important file:
 *    import { backupFile } from '../services/storageService';
 *    
 *    await backupFile('important-data.json', 'exports');
 * 
 * 8. Complete file processing workflow:
 *    // Save temporary file
 *    const tempName = generateUniqueFileName(file.originalname);
 *    await saveFile(file.buffer, tempName, 'temp');
 *    
 *    // Process file (e.g., upload to Cloudinary)
 *    const cloudinaryUrl = await uploadToCloudinary(file.buffer);
 *    
 *    // Delete temporary file
 *    await deleteFile(tempName, 'temp');
 * 
 * 
 * STORAGE STRUCTURE:
 * 
 * backend/
 * └── storage/
 *     ├── temp/          # Temporary files (auto-cleanup)
 *     ├── uploads/       # User uploads before processing
 *     ├── exports/       # Data exports (CSV, JSON)
 *     ├── backups/       # File backups
 *     ├── logs/          # Log files
 *     └── cache/         # Cache files
 * 
 * 
 * DIRECTORY PURPOSES:
 * 
 * temp:
 * - Temporary file storage during upload/processing
 * - Auto-cleanup after 24 hours
 * - Used as intermediate storage before cloud upload
 * 
 * uploads:
 * - User uploaded files that need to be kept locally
 * - Profile pictures before Cloudinary upload
 * - Documents for processing
 * 
 * exports:
 * - Data exports (CSV, JSON, Excel)
 * - Report files
 * - Backup data
 * 
 * backups:
 * - Important file backups
 * - Configuration backups
 * - Database dumps
 * 
 * logs:
 * - Application logs
 * - Error logs
 * - Activity logs
 * - Audit trails
 * 
 * cache:
 * - Cached data
 * - Generated thumbnails
 * - Temporary computed data
 * 
 * 
 * AUTOMATIC CLEANUP:
 * 
 * Schedule cleanup in cron job:
 * import { cleanupOldFiles } from '../services/storageService';
 * 
 * // Every day at midnight
 * cron.schedule('0 0 * * *', async () => {
 *   await cleanupOldFiles('temp', 1);    // 24 hours
 *   await cleanupOldFiles('cache', 7);   // 7 days
 *   await cleanupOldFiles('exports', 30); // 30 days
 * });
 * 
 * 
 * BEST PRACTICES:
 * 
 * ✅ Always use temp directory for intermediate files
 * ✅ Clean up temp files after processing
 * ✅ Use unique file names to avoid conflicts
 * ✅ Backup important files before operations
 * ✅ Monitor storage size regularly
 * ✅ Set up automatic cleanup for temp files
 * ❌ Don't store sensitive data without encryption
 * ❌ Don't store user files permanently (use cloud)
 * ❌ Don't let temp files accumulate
 * 
 * 
 * ERROR HANDLING:
 * 
 * All functions handle errors gracefully:
 * - Returns false/null on failure
 * - Logs errors to console
 * - Doesn't throw exceptions
 * - Safe to use in production
 * 
 * 
 * FILE SIZE FORMATTING:
 * 
 * import { formatFileSize } from '../services/storageService';
 * 
 * formatFileSize(1024);        // "1 KB"
 * formatFileSize(1048576);     // "1 MB"
 * formatFileSize(1073741824);  // "1 GB"
 * 
 * 
 * MONITORING:
 * 
 * Create admin endpoint to monitor storage:
 * 
 * export const getStorageStats = async (req, res, next) => {
 *   const stats = await getStorageStatistics();
 *   res.json({ success: true, data: stats });
 * };
 * 
 * 
 * INTEGRATION WITH CLOUDINARY:
 * 
 * // Save locally first
 * const tempName = generateUniqueFileName(file.originalname);
 * await saveFile(file.buffer, tempName, 'temp');
 * 
 * // Upload to Cloudinary
 * const cloudinaryUrl = await uploadImage(file.buffer, file.originalname);
 * 
 * // Delete local copy
 * await deleteFile(tempName, 'temp');
 * 
 * 
 * SECURITY CONSIDERATIONS:
 * 
 * ✅ Validate file names before operations
 * ✅ Use generated unique names
 * ✅ Don't expose full file paths to users
 * ✅ Implement access control for sensitive files
 * ❌ Don't trust user-provided file names
 * ❌ Don't allow path traversal (../)
 * ❌ Don't store passwords or tokens
 */