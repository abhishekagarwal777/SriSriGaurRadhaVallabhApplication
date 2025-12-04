import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Database Connection Configuration for ISKCON Bhopal
 * Handles MongoDB connection with retry logic and error handling
 */

interface ConnectionOptions {
  maxRetries?: number;
  retryDelay?: number;
}

class Database {
  private static instance: Database;
  private connectionAttempts: number = 0;
  private maxRetries: number = 5;
  private retryDelay: number = 5000; // 5 seconds
  private isConnected: boolean = false;

  private constructor() {
    // Private constructor for singleton pattern
  }

  /**
   * Get singleton instance of Database
   */
  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  /**
   * Connect to MongoDB database
   */
  public async connect(options?: ConnectionOptions): Promise<void> {
    // Override default options if provided
    if (options?.maxRetries) this.maxRetries = options.maxRetries;
    if (options?.retryDelay) this.retryDelay = options.retryDelay;

    // Check if already connected
    if (this.isConnected) {
      console.log('📊 Database is already connected');
      return;
    }

    // Get MongoDB URI from environment variables
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
      throw new Error('❌ MONGODB_URI is not defined in environment variables');
    }

    // Mongoose connection options
    const mongooseOptions = {
      // Buffering: false means throw errors immediately if not connected
      bufferCommands: false,
      
      // Connection pool size
      maxPoolSize: 10,
      minPoolSize: 5,
      
      // Timeout settings
      serverSelectionTimeoutMS: 5000, // 5 seconds
      socketTimeoutMS: 45000, // 45 seconds
      
      // Connection naming for debugging
      appName: 'ISKCON_Bhopal_App',
    };

    try {
      console.log('🔄 Connecting to MongoDB...');
      console.log(`📍 Database: ${this.getDatabaseName(MONGODB_URI)}`);

      await mongoose.connect(MONGODB_URI, mongooseOptions);

      this.isConnected = true;
      this.connectionAttempts = 0;

      console.log('✅ MongoDB connected successfully');
      console.log(`🌐 Host: ${mongoose.connection.host}`);
      console.log(`📊 Database: ${mongoose.connection.name}`);

      // Setup connection event handlers
      this.setupEventHandlers();

    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      
      this.connectionAttempts++;

      if (this.connectionAttempts < this.maxRetries) {
        console.log(`🔄 Retrying connection (${this.connectionAttempts}/${this.maxRetries})...`);
        console.log(`⏳ Waiting ${this.retryDelay / 1000} seconds before retry...`);
        
        await this.sleep(this.retryDelay);
        return this.connect(options);
      } else {
        console.error(`❌ Failed to connect after ${this.maxRetries} attempts`);
        throw new Error('Database connection failed');
      }
    }
  }

  /**
   * Disconnect from MongoDB
   */
  public async disconnect(): Promise<void> {
    try {
      if (this.isConnected) {
        await mongoose.connection.close();
        this.isConnected = false;
        console.log('✅ MongoDB disconnected successfully');
      }
    } catch (error) {
      console.error('❌ Error disconnecting from MongoDB:', error);
      throw error;
    }
  }

  /**
   * Setup mongoose connection event handlers
   */
  private setupEventHandlers(): void {
    // Connection successful
    mongoose.connection.on('connected', () => {
      console.log('🟢 Mongoose connected to MongoDB');
      this.isConnected = true;
    });

    // Connection error
    mongoose.connection.on('error', (error) => {
      console.error('🔴 Mongoose connection error:', error);
      this.isConnected = false;
    });

    // Connection disconnected
    mongoose.connection.on('disconnected', () => {
      console.log('🟡 Mongoose disconnected from MongoDB');
      this.isConnected = false;
      
      // Attempt to reconnect
      if (this.connectionAttempts < this.maxRetries) {
        console.log('🔄 Attempting to reconnect...');
        this.connect();
      }
    });

    // MongoDB connection lost
    mongoose.connection.on('reconnected', () => {
      console.log('🟢 Mongoose reconnected to MongoDB');
      this.isConnected = true;
    });

    // Handle application termination
    process.on('SIGINT', async () => {
      await this.gracefulShutdown('SIGINT');
    });

    process.on('SIGTERM', async () => {
      await this.gracefulShutdown('SIGTERM');
    });
  }

  /**
   * Graceful shutdown handler
   */
  private async gracefulShutdown(signal: string): Promise<void> {
    console.log(`\n🛑 ${signal} signal received: closing MongoDB connection`);
    
    try {
      await this.disconnect();
      console.log('✅ MongoDB connection closed through app termination');
      process.exit(0);
    } catch (error) {
      console.error('❌ Error during graceful shutdown:', error);
      process.exit(1);
    }
  }

  /**
   * Get database name from connection URI
   */
  private getDatabaseName(uri: string): string {
    try {
      const match = uri.match(/\/([^/?]+)(\?|$)/);
      return match ? match[1] : 'unknown';
    } catch {
      return 'unknown';
    }
  }

  /**
   * Check if database is connected
   */
  public isDbConnected(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  /**
   * Get connection status
   */
  public getConnectionStatus(): string {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    return states[mongoose.connection.readyState] || 'unknown';
  }

  /**
   * Helper function to sleep
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Health check for database
   */
  public async healthCheck(): Promise<{
    status: string;
    database: string;
    host: string;
    readyState: number;
  }> {
    return {
      status: this.getConnectionStatus(),
      database: mongoose.connection.name || 'N/A',
      host: mongoose.connection.host || 'N/A',
      readyState: mongoose.connection.readyState,
    };
  }

  /**
   * Drop database (USE WITH CAUTION - only for development)
   */
  public async dropDatabase(): Promise<void> {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot drop database in production environment');
    }

    try {
      await mongoose.connection.dropDatabase();
      console.log('⚠️ Database dropped successfully');
    } catch (error) {
      console.error('❌ Error dropping database:', error);
      throw error;
    }
  }

  /**
   * Get database statistics
   */
  public async getStats(): Promise<any> {
    try {
      const stats = await mongoose.connection.db.stats();
      return {
        database: mongoose.connection.name,
        collections: stats.collections,
        dataSize: `${(stats.dataSize / (1024 * 1024)).toFixed(2)} MB`,
        storageSize: `${(stats.storageSize / (1024 * 1024)).toFixed(2)} MB`,
        indexes: stats.indexes,
        indexSize: `${(stats.indexSize / (1024 * 1024)).toFixed(2)} MB`,
        objects: stats.objects,
      };
    } catch (error) {
      console.error('❌ Error getting database stats:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const database = Database.getInstance();

// Export default for easy import
export default database;

/**
 * USAGE EXAMPLES:
 * 
 * // In server.ts or app.ts:
 * import database from './config/database';
 * 
 * // Connect to database
 * await database.connect();
 * 
 * // Check connection status
 * console.log(database.isDbConnected());
 * 
 * // Get health check
 * const health = await database.healthCheck();
 * console.log(health);
 * 
 * // Get database stats
 * const stats = await database.getStats();
 * console.log(stats);
 * 
 * // Disconnect (usually not needed, handled automatically)
 * await database.disconnect();
 */