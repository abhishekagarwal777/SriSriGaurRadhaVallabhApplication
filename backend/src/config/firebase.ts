import { v2 as cloudinary } from 'cloudinary';
import config from './env';
import fs from 'fs';

/**
 * Cloudinary Configuration for ISKCON Bhopal
 * Handles:
 * - Image and file uploads
 * - Deletion
 * - Generating public URLs
 */

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

class CloudinaryService {
  private static instance: CloudinaryService;
  private isInitialized: boolean = false;

  private constructor() {
    // Singleton
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): CloudinaryService {
    if (!CloudinaryService.instance) {
      CloudinaryService.instance = new CloudinaryService();
    }
    return CloudinaryService.instance;
  }

  /**
   * Initialize Cloudinary
   */
  public initialize(): void {
    if (this.isInitialized) {
      console.log('☁️ Cloudinary is already initialized');
      return;
    }

    try {
      this.validateConfig();

      const cloudinaryConfig: CloudinaryConfig = {
        cloudName: config.CLOUDINARY_CLOUD_NAME,
        apiKey: config.CLOUDINARY_API_KEY,
        apiSecret: config.CLOUDINARY_API_SECRET,
      };

      cloudinary.config({
        cloud_name: cloudinaryConfig.cloudName,
        api_key: cloudinaryConfig.apiKey,
        api_secret: cloudinaryConfig.apiSecret,
      });

      this.isInitialized = true;

      console.log('✅ Cloudinary initialized successfully');
      console.log(`☁️ Cloud Name: ${cloudinaryConfig.cloudName}`);
    } catch (error) {
      console.error('❌ Cloudinary initialization failed:', error);
      throw error;
    }
  }

  /**
   * Validate Cloudinary configuration
   */
  private validateConfig(): void {
    const requiredFields = [
      'CLOUDINARY_CLOUD_NAME',
      'CLOUDINARY_API_KEY',
      'CLOUDINARY_API_SECRET',
    ];

    const missingFields = requiredFields.filter(
      (field) => !config[field as keyof typeof config]
    );

    if (missingFields.length > 0) {
      throw new Error(
        `Missing Cloudinary configuration: ${missingFields.join(', ')}`
      );
    }
  }

  /**
   * Upload file to Cloudinary
   */
  public async uploadFile(
    filePath: string,
    folder: string = 'uploads',
    metadata?: { [key: string]: string }
  ): Promise<string> {
    try {
      const result = await cloudinary.uploader.upload(filePath, {
        folder,
        resource_type: 'auto',
        context: metadata,
      });

      console.log(`✅ File uploaded to Cloudinary: ${result.secure_url}`);

      // Optionally delete local file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      return result.secure_url;
    } catch (error) {
      console.error('❌ Error uploading file to Cloudinary:', error);
      throw error;
    }
  }

  /**
   * Upload buffer to Cloudinary
   */
  public async uploadBuffer(
    buffer: Buffer,
    fileName: string,
    folder: string = 'uploads',
    contentType: string = 'application/octet-stream',
    metadata?: { [key: string]: string }
  ): Promise<string> {
    try {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: 'auto',
            public_id: fileName,
            context: metadata,
          },
          (error, result) => {
            if (error || !result) {
              console.error('❌ Buffer upload failed:', error);
              return reject(error);
            }
            console.log(`✅ Buffer uploaded to Cloudinary: ${result.secure_url}`);
            resolve(result.secure_url);
          }
        );
        stream.end(buffer);
      });
    } catch (error) {
      console.error('❌ Error uploading buffer to Cloudinary:', error);
      throw error;
    }
  }

  /**
   * Delete file from Cloudinary
   */
  public async deleteFile(publicId: string): Promise<void> {
    try {
      const response = await cloudinary.uploader.destroy(publicId);
      console.log(`✅ File deleted from Cloudinary: ${response.result}`);
    } catch (error) {
      console.error('❌ Error deleting file from Cloudinary:', error);
      throw error;
    }
  }

  /**
   * Get direct file URL (Cloudinary uses secure URLs)
   */
  public getFileUrl(publicId: string): string {
    return cloudinary.url(publicId, {
      secure: true,
    });
  }

  /**
   * Check if Cloudinary is initialized
   */
  public isCloudinaryInitialized(): boolean {
    return this.isInitialized;
  }
}

// Export singleton instance
export const cloudinaryService = CloudinaryService.getInstance();
export default cloudinaryService;

/**
 * USAGE EXAMPLES:
 * 
 * import cloudinaryService from './config/cloudinary';
 * 
 * // Initialize Cloudinary
 * cloudinaryService.initialize();
 * 
 * // Upload file
 * const url = await cloudinaryService.uploadFile(
 *   './temp/image.jpg',
 *   'darshan/2025-01-15'
 * );
 * 
 * // Upload buffer
 * const url2 = await cloudinaryService.uploadBuffer(
 *   buffer,
 *   'morning-darshan',
 *   'darshan'
 * );
 * 
 * // Delete file
 * await cloudinaryService.deleteFile('darshan/old-image');
 */






















// import admin from 'firebase-admin';
// import config from './env';

// /**
//  * Firebase Configuration for ISKCON Bhopal
//  * Handles Firebase Admin SDK initialization for:
//  * - Cloud Storage (for images/files)
//  * - Cloud Messaging (for push notifications)
//  * - Firestore (optional, for real-time features)
//  */

// interface FirebaseConfig {
//   projectId: string;
//   privateKey: string;
//   clientEmail: string;
//   storageBucket?: string;
//   databaseURL?: string;
// }

// class FirebaseService {
//   private static instance: FirebaseService;
//   private app: admin.app.App | null = null;
//   private storage: admin.storage.Storage | null = null;
//   private messaging: admin.messaging.Messaging | null = null;
//   private firestore: admin.firestore.Firestore | null = null;
//   private isInitialized: boolean = false;

//   private constructor() {
//     // Private constructor for singleton pattern
//   }

//   /**
//    * Get singleton instance
//    */
//   public static getInstance(): FirebaseService {
//     if (!FirebaseService.instance) {
//       FirebaseService.instance = new FirebaseService();
//     }
//     return FirebaseService.instance;
//   }

//   /**
//    * Initialize Firebase Admin SDK
//    */
//   public initialize(): void {
//     if (this.isInitialized) {
//       console.log('🔥 Firebase is already initialized');
//       return;
//     }

//     try {
//       // Validate Firebase configuration
//       this.validateConfig();

//       const firebaseConfig: FirebaseConfig = {
//         projectId: config.FIREBASE_PROJECT_ID,
//         privateKey: config.FIREBASE_PRIVATE_KEY,
//         clientEmail: config.FIREBASE_CLIENT_EMAIL,
//         storageBucket: config.FIREBASE_STORAGE_BUCKET,
//         databaseURL: config.FIREBASE_DATABASE_URL,
//       };

//       // Initialize Firebase Admin
//       this.app = admin.initializeApp({
//         credential: admin.credential.cert({
//           projectId: firebaseConfig.projectId,
//           privateKey: firebaseConfig.privateKey,
//           clientEmail: firebaseConfig.clientEmail,
//         }),
//         storageBucket: firebaseConfig.storageBucket,
//         databaseURL: firebaseConfig.databaseURL,
//       });

//       // Initialize services
//       this.storage = admin.storage();
//       this.messaging = admin.messaging();
//       this.firestore = admin.firestore();

//       this.isInitialized = true;

//       console.log('✅ Firebase initialized successfully');
//       console.log(`🔥 Project ID: ${firebaseConfig.projectId}`);
//       console.log(`📦 Storage Bucket: ${firebaseConfig.storageBucket || 'Not configured'}`);

//     } catch (error) {
//       console.error('❌ Firebase initialization failed:', error);
      
//       // Check for common errors
//       if (error instanceof Error) {
//         if (error.message.includes('private_key')) {
//           console.error('💡 Hint: Check FIREBASE_PRIVATE_KEY format in .env');
//         } else if (error.message.includes('project_id')) {
//           console.error('💡 Hint: Check FIREBASE_PROJECT_ID in .env');
//         } else if (error.message.includes('client_email')) {
//           console.error('💡 Hint: Check FIREBASE_CLIENT_EMAIL in .env');
//         }
//       }

//       throw error;
//     }
//   }

//   /**
//    * Validate Firebase configuration
//    */
//   private validateConfig(): void {
//     const requiredFields = [
//       'FIREBASE_PROJECT_ID',
//       'FIREBASE_PRIVATE_KEY',
//       'FIREBASE_CLIENT_EMAIL',
//     ];

//     const missingFields = requiredFields.filter(
//       (field) => !config[field as keyof typeof config]
//     );

//     if (missingFields.length > 0) {
//       throw new Error(
//         `Missing Firebase configuration: ${missingFields.join(', ')}`
//       );
//     }

//     // Validate email format
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(config.FIREBASE_CLIENT_EMAIL)) {
//       throw new Error('Invalid FIREBASE_CLIENT_EMAIL format');
//     }
//   }

//   /**
//    * Get Storage instance
//    */
//   public getStorage(): admin.storage.Storage {
//     if (!this.isInitialized) {
//       throw new Error('Firebase not initialized. Call initialize() first.');
//     }
//     if (!this.storage) {
//       throw new Error('Firebase Storage not available');
//     }
//     return this.storage;
//   }

//   /**
//    * Get Messaging instance
//    */
//   public getMessaging(): admin.messaging.Messaging {
//     if (!this.isInitialized) {
//       throw new Error('Firebase not initialized. Call initialize() first.');
//     }
//     if (!this.messaging) {
//       throw new Error('Firebase Messaging not available');
//     }
//     return this.messaging;
//   }

//   /**
//    * Get Firestore instance
//    */
//   public getFirestore(): admin.firestore.Firestore {
//     if (!this.isInitialized) {
//       throw new Error('Firebase not initialized. Call initialize() first.');
//     }
//     if (!this.firestore) {
//       throw new Error('Firebase Firestore not available');
//     }
//     return this.firestore;
//   }

//   /**
//    * Upload file to Firebase Storage
//    */
//   public async uploadFile(
//     filePath: string,
//     destination: string,
//     metadata?: { [key: string]: string }
//   ): Promise<string> {
//     try {
//       const bucket = this.getStorage().bucket();
//       const file = bucket.file(destination);

//       await bucket.upload(filePath, {
//         destination,
//         metadata: {
//           metadata: metadata || {},
//         },
//       });

//       // Make file publicly accessible
//       await file.makePublic();

//       // Get public URL
//       const publicUrl = `https://storage.googleapis.com/${bucket.name}/${destination}`;

//       console.log(`✅ File uploaded: ${publicUrl}`);
//       return publicUrl;

//     } catch (error) {
//       console.error('❌ Error uploading file to Firebase:', error);
//       throw error;
//     }
//   }

//   /**
//    * Upload buffer to Firebase Storage
//    */
//   public async uploadBuffer(
//     buffer: Buffer,
//     destination: string,
//     contentType: string,
//     metadata?: { [key: string]: string }
//   ): Promise<string> {
//     try {
//       const bucket = this.getStorage().bucket();
//       const file = bucket.file(destination);

//       await file.save(buffer, {
//         metadata: {
//           contentType,
//           metadata: metadata || {},
//         },
//       });

//       // Make file publicly accessible
//       await file.makePublic();

//       // Get public URL
//       const publicUrl = `https://storage.googleapis.com/${bucket.name}/${destination}`;

//       console.log(`✅ Buffer uploaded: ${publicUrl}`);
//       return publicUrl;

//     } catch (error) {
//       console.error('❌ Error uploading buffer to Firebase:', error);
//       throw error;
//     }
//   }

//   /**
//    * Delete file from Firebase Storage
//    */
//   public async deleteFile(filePath: string): Promise<void> {
//     try {
//       const bucket = this.getStorage().bucket();
//       await bucket.file(filePath).delete();
//       console.log(`✅ File deleted: ${filePath}`);
//     } catch (error) {
//       console.error('❌ Error deleting file from Firebase:', error);
//       throw error;
//     }
//   }

//   /**
//    * Send push notification to a single device
//    */
//   public async sendNotification(
//     token: string,
//     notification: {
//       title: string;
//       body: string;
//       imageUrl?: string;
//     },
//     data?: { [key: string]: string }
//   ): Promise<string> {
//     try {
//       const message: admin.messaging.Message = {
//         token,
//         notification: {
//           title: notification.title,
//           body: notification.body,
//           imageUrl: notification.imageUrl,
//         },
//         data: data || {},
//         android: {
//           priority: 'high',
//           notification: {
//             sound: 'default',
//             channelId: 'default',
//           },
//         },
//         apns: {
//           payload: {
//             aps: {
//               sound: 'default',
//             },
//           },
//         },
//       };

//       const response = await this.getMessaging().send(message);
//       console.log(`✅ Notification sent successfully: ${response}`);
//       return response;

//     } catch (error) {
//       console.error('❌ Error sending notification:', error);
//       throw error;
//     }
//   }

//   /**
//    * Send push notification to multiple devices
//    */
//   public async sendMulticastNotification(
//     tokens: string[],
//     notification: {
//       title: string;
//       body: string;
//       imageUrl?: string;
//     },
//     data?: { [key: string]: string }
//   ): Promise<admin.messaging.BatchResponse> {
//     try {
//       const message: admin.messaging.MulticastMessage = {
//         tokens,
//         notification: {
//           title: notification.title,
//           body: notification.body,
//           imageUrl: notification.imageUrl,
//         },
//         data: data || {},
//         android: {
//           priority: 'high',
//           notification: {
//             sound: 'default',
//             channelId: 'default',
//           },
//         },
//         apns: {
//           payload: {
//             aps: {
//               sound: 'default',
//             },
//           },
//         },
//       };

//       const response = await this.getMessaging().sendEachForMulticast(message);
      
//       console.log(`✅ Multicast notification sent`);
//       console.log(`   Success: ${response.successCount}`);
//       console.log(`   Failure: ${response.failureCount}`);

//       return response;

//     } catch (error) {
//       console.error('❌ Error sending multicast notification:', error);
//       throw error;
//     }
//   }

//   /**
//    * Send notification to a topic
//    */
//   public async sendTopicNotification(
//     topic: string,
//     notification: {
//       title: string;
//       body: string;
//       imageUrl?: string;
//     },
//     data?: { [key: string]: string }
//   ): Promise<string> {
//     try {
//       const message: admin.messaging.Message = {
//         topic,
//         notification: {
//           title: notification.title,
//           body: notification.body,
//           imageUrl: notification.imageUrl,
//         },
//         data: data || {},
//         android: {
//           priority: 'high',
//         },
//       };

//       const response = await this.getMessaging().send(message);
//       console.log(`✅ Topic notification sent to "${topic}": ${response}`);
//       return response;

//     } catch (error) {
//       console.error('❌ Error sending topic notification:', error);
//       throw error;
//     }
//   }

//   /**
//    * Subscribe devices to a topic
//    */
//   public async subscribeToTopic(
//     tokens: string[],
//     topic: string
//   ): Promise<admin.messaging.MessagingTopicManagementResponse> {
//     try {
//       const response = await this.getMessaging().subscribeToTopic(tokens, topic);
      
//       console.log(`✅ Subscribed to topic "${topic}"`);
//       console.log(`   Success: ${response.successCount}`);
//       console.log(`   Failure: ${response.failureCount}`);

//       return response;

//     } catch (error) {
//       console.error('❌ Error subscribing to topic:', error);
//       throw error;
//     }
//   }

//   /**
//    * Unsubscribe devices from a topic
//    */
//   public async unsubscribeFromTopic(
//     tokens: string[],
//     topic: string
//   ): Promise<admin.messaging.MessagingTopicManagementResponse> {
//     try {
//       const response = await this.getMessaging().unsubscribeFromTopic(tokens, topic);
      
//       console.log(`✅ Unsubscribed from topic "${topic}"`);
//       console.log(`   Success: ${response.successCount}`);
//       console.log(`   Failure: ${response.failureCount}`);

//       return response;

//     } catch (error) {
//       console.error('❌ Error unsubscribing from topic:', error);
//       throw error;
//     }
//   }

//   /**
//    * Get file URL from Firebase Storage
//    */
//   public getFileUrl(filePath: string): string {
//     const bucket = this.getStorage().bucket();
//     return `https://storage.googleapis.com/${bucket.name}/${filePath}`;
//   }

//   /**
//    * Check if Firebase is initialized
//    */
//   public isFirebaseInitialized(): boolean {
//     return this.isInitialized;
//   }

//   /**
//    * Get Firebase App instance
//    */
//   public getApp(): admin.app.App {
//     if (!this.app) {
//       throw new Error('Firebase not initialized');
//     }
//     return this.app;
//   }
// }

// // Export singleton instance
// export const firebaseService = FirebaseService.getInstance();

// // Export default
// export default firebaseService;

// /**
//  * USAGE EXAMPLES:
//  * 
//  * import firebaseService from './config/firebase';
//  * 
//  * // Initialize Firebase (call once in server.ts)
//  * firebaseService.initialize();
//  * 
//  * // Upload file
//  * const url = await firebaseService.uploadFile(
//  *   './temp/image.jpg',
//  *   'darshan/2025-01-15/morning.jpg'
//  * );
//  * 
//  * // Send notification
//  * await firebaseService.sendNotification(
//  *   userToken,
//  *   {
//  *     title: 'New Darshan Available',
//  *     body: 'Morning darshan photos are now available'
//  *   }
//  * );
//  * 
//  * // Send to multiple devices
//  * await firebaseService.sendMulticastNotification(
//  *   [token1, token2, token3],
//  *   {
//  *     title: 'Festival Alert',
//  *     body: 'Janmashtami celebration tomorrow'
//  *   }
//  * );
//  * 
//  * // Send to topic
//  * await firebaseService.sendTopicNotification(
//  *   'all-users',
//  *   {
//  *     title: 'Temple Announcement',
//  *     body: 'Special program at 7 PM'
//  *   }
//  * );
//  * 
//  * // Delete file
//  * await firebaseService.deleteFile('darshan/old-image.jpg');
//  */