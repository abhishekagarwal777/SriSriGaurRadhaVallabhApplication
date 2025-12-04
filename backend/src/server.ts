import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from './app';
import { success, error, info, logServerStart, logDatabaseConnection } from './utils/logger';
import { initializeStorage } from './services/storageService';

/**
 * Load environment variables
 * Must be done before importing app
 */
dotenv.config();

/**
 * Server Configuration
 */
const PORT = parseInt(process.env.PORT || '5000', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/iskcon_bhopal';

/**
 * Database Connection Options
 */
const dbOptions = {
  // Connection options for MongoDB
  maxPoolSize: 10, // Maximum number of connections in the pool
  minPoolSize: 2, // Minimum number of connections in the pool
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  serverSelectionTimeoutMS: 5000, // Timeout for server selection
  family: 4, // Use IPv4, skip trying IPv6
};

/**
 * Connect to MongoDB Database
 */
const connectDatabase = async (): Promise<void> => {
  try {
    await info('🔌 Connecting to MongoDB...');

    const connection = await mongoose.connect(MONGODB_URI, dbOptions);

    const dbName = connection.connection.db?.databaseName || 'iskcon_bhopal';
    await logDatabaseConnection(dbName);

    // Log connection details
    console.log(`📍 Database Host: ${connection.connection.host}`);
    console.log(`📊 Database Name: ${dbName}`);
    console.log(`🔗 Connection State: ${connection.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);

    // Listen for MongoDB events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected successfully');
    });

  } catch (err) {
    await error('Failed to connect to database', err as Error);
    console.error('❌ MongoDB connection error:', err);
    console.error('💡 Please check:');
    console.error('   1. MongoDB is running (mongod service)');
    console.error('   2. MONGODB_URI in .env is correct');
    console.error('   3. Network connectivity');
    console.error('   4. MongoDB authentication credentials (if applicable)');
    process.exit(1);
  }
};

/**
 * Initialize Application Services
 */
const initializeServices = async (): Promise<void> => {
  try {
    await info('🔧 Initializing services...');

    // Initialize local storage directories
    await initializeStorage();
    await success('✅ Storage initialized');

    // Check required environment variables
    const requiredEnvVars = [
      'JWT_SECRET',
      'MONGODB_URI',
    ];

    const missingEnvVars = requiredEnvVars.filter(
      (envVar) => !process.env[envVar]
    );

    if (missingEnvVars.length > 0) {
      console.warn('⚠️  Missing environment variables:');
      missingEnvVars.forEach((envVar) => {
        console.warn(`   - ${envVar}`);
      });
      console.warn('💡 Some features may not work correctly.');
    }

    // Check optional but recommended environment variables
    const optionalEnvVars = [
      { name: 'CLOUDINARY_CLOUD_NAME', service: 'Cloudinary' },
      { name: 'CLOUDINARY_API_KEY', service: 'Cloudinary' },
      { name: 'CLOUDINARY_API_SECRET', service: 'Cloudinary' },
      { name: 'FAST2SMS_API_KEY', service: 'Fast2SMS' },
      { name: 'EMAIL_HOST', service: 'Email' },
      { name: 'EMAIL_USER', service: 'Email' },
      { name: 'EMAIL_PASSWORD', service: 'Email' },
      { name: 'RAZORPAY_KEY_ID', service: 'Razorpay' },
      { name: 'RAZORPAY_KEY_SECRET', service: 'Razorpay' },
    ];

    const missingOptionalEnvVars = optionalEnvVars.filter(
      (envVar) => !process.env[envVar.name]
    );

    if (missingOptionalEnvVars.length > 0) {
      console.info('ℹ️  Optional services not configured:');
      const services = [...new Set(missingOptionalEnvVars.map((v) => v.service))];
      services.forEach((service) => {
        console.info(`   - ${service}`);
      });
    }

    await success('✅ Services initialized');
  } catch (err) {
    await error('Failed to initialize services', err as Error);
    throw err;
  }
};

/**
 * Start Express Server
 */
const startServer = async (): Promise<void> => {
  try {
    const server = app.listen(PORT, '0.0.0.0', () => {
      logServerStart(PORT, NODE_ENV);
      
      console.log('\n📱 ISKCON Bhopal Backend API');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`🌐 Server running at:`);
      console.log(`   Local:   http://localhost:${PORT}`);
      console.log(`   Network: http://0.0.0.0:${PORT}`);
      console.log(`\n🔗 API Base URL: http://localhost:${PORT}/api/v1`);
      console.log(`\n📚 Available Endpoints:`);
      console.log(`   Authentication:    /api/v1/auth`);
      console.log(`   Users:            /api/v1/users`);
      console.log(`   Admin:            /api/v1/admin`);
      console.log(`   Coupons:          /api/v1/coupons`);
      console.log(`   Darshan:          /api/v1/darshan`);
      console.log(`   Events:           /api/v1/events`);
      console.log(`   Festivals:        /api/v1/festivals`);
      console.log(`   Bhagavad Gita:    /api/v1/gita`);
      console.log(`   Lectures:         /api/v1/lectures`);
      console.log(`   Books:            /api/v1/books`);
      console.log(`   Sankirtan:        /api/v1/sankirtan`);
      console.log(`\n⚡ Health Check:     http://localhost:${PORT}/health`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      if (NODE_ENV === 'development') {
        console.log('🔧 Development Mode Tips:');
        console.log('   - Hot reload enabled with nodemon');
        console.log('   - Detailed error messages');
        console.log('   - CORS allows all origins');
        console.log('   - Rate limiting is lenient\n');
      } else {
        console.log('🚀 Production Mode:');
        console.log('   - Optimized performance');
        console.log('   - Strict security policies');
        console.log('   - Error details hidden from clients\n');
      }

      console.log('💡 Quick Start:');
      console.log('   1. Test health: curl http://localhost:' + PORT + '/health');
      console.log('   2. Create admin: npm run seed:admin');
      console.log('   3. Test login: POST /api/v1/auth/admin/login\n');

      console.log('🙏 Hare Krishna! Server is ready to serve.\n');
    });

    // Handle server errors
    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        console.error('💡 Try one of these solutions:');
        console.error(`   1. Kill the process using port ${PORT}`);
        console.error(`   2. Change PORT in .env file`);
        console.error(`   3. Run: lsof -ti:${PORT} | xargs kill -9`);
      } else {
        console.error('❌ Server error:', err);
      }
      process.exit(1);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n👋 ${signal} received. Starting graceful shutdown...`);

      // Stop accepting new connections
      server.close(async () => {
        console.log('✅ HTTP server closed');

        // Close database connection
        try {
          await mongoose.connection.close();
          console.log('✅ Database connection closed');
        } catch (err) {
          console.error('❌ Error closing database:', err);
        }

        console.log('👋 Goodbye! Server shutdown complete.\n');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('⚠️  Forcefully shutting down after timeout');
        process.exit(1);
      }, 10000);
    };

    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (err) {
    await error('Failed to start server', err as Error);
    process.exit(1);
  }
};

/**
 * Bootstrap Application
 * 1. Connect to database
 * 2. Initialize services
 * 3. Start server
 */
const bootstrap = async (): Promise<void> => {
  try {
    console.log('\n');
    console.log('╔═══════════════════════════════════════════════╗');
    console.log('║                                               ║');
    console.log('║        🕉️  ISKCON BHOPAL API SERVER  🕉️       ║');
    console.log('║                                               ║');
    console.log('╚═══════════════════════════════════════════════╝');
    console.log('\n');

    await info(`🚀 Starting server in ${NODE_ENV} mode...`);

    // Step 1: Connect to database
    await connectDatabase();

    // Step 2: Initialize services
    await initializeServices();

    // Step 3: Start Express server
    await startServer();

  } catch (err) {
    console.error('\n❌ Failed to start application:', err);
    process.exit(1);
  }
};

/**
 * Handle uncaught exceptions
 * This should catch any errors that occur during startup
 */
process.on('uncaughtException', (err: Error) => {
  console.error('❌ UNCAUGHT EXCEPTION! 💥');
  console.error('Error:', err.name, '-', err.message);
  console.error('Stack:', err.stack);
  console.error('⚠️  Application will terminate...\n');
  process.exit(1);
});

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason: any) => {
  console.error('❌ UNHANDLED REJECTION! 💥');
  console.error('Reason:', reason);
  console.error('⚠️  Application will terminate...\n');
  process.exit(1);
});

/**
 * Start the application
 */
bootstrap();