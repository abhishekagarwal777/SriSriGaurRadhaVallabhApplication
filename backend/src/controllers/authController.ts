import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Admin from '../models/Admin';
import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../config/env';
// import type { StringValue } from "jsonwebtoken";


/**
 * Authentication Controller
 * Handles user and admin authentication:
 * - Mobile OTP login
 * - Google Sign-In
 * - Registration/Onboarding
 * - Password-based login
 * - Token generation and refresh
 */

// ==================== HELPER FUNCTIONS ====================

/**
 * Generate JWT token
 */
const generateToken = (id: string, role: string) => {
  const payload = { id, role };

  const options: SignOptions = {
    expiresIn: config.JWT_EXPIRE as any,
  };

  return jwt.sign(payload, config.JWT_SECRET as string, options);
};

/**
 * Generate refresh token
 */
const generateRefreshToken = (id: string, role: string) => {
  const payload = { id, role };

  const options: SignOptions = {
    expiresIn: config.JWT_REFRESH_EXPIRE as any,
  };

  return jwt.sign(payload, config.JWT_REFRESH_SECRET as string, options);
};

/**
 * Send OTP via SMS (placeholder - implement with Twilio)
 */
const sendOTP = async (mobileNumber: string, otp: string): Promise<boolean> => {
  try {
    // TODO: Implement Twilio SMS sending
    console.log(`Sending OTP ${otp} to ${mobileNumber}`);
    
    // For development, log the OTP
    if (config.NODE_ENV === 'development') {
      console.log(`📱 OTP for ${mobileNumber}: ${otp}`);
    }
    
    return true;
  } catch (error) {
    console.error('Error sending OTP:', error);
    return false;
  }
};

// ==================== USER AUTHENTICATION ====================

/**
 * @desc    Send OTP to mobile number
 * @route   POST /api/auth/send-otp
 * @access  Public
 */
export const sendOTPToMobile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { mobileNumber, countryCode = '+91' } = req.body;
    
    // Validation
    if (!mobileNumber) {
      res.status(400).json({
        success: false,
        message: 'Mobile number is required'
      });
      return;
    }
    
    // Validate mobile number format (10 digits)
    if (!/^[0-9]{10}$/.test(mobileNumber)) {
      res.status(400).json({
        success: false,
        message: 'Invalid mobile number format'
      });
      return;
    }
    
    // Find or create user
    let user = await User.findOne({ mobileNumber });
    
    if (!user) {
      // Create new user
      user = await User.create({
        mobileNumber,
        countryCode
      });
    }
    
    // Check if user is active
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.'
      });
      return;
    }
    
    // Check OTP rate limiting
    if (user.lastOtpSent) {
      const timeSinceLastOTP = Date.now() - user.lastOtpSent.getTime();
      const minInterval = 60 * 1000; // 1 minute
      
      if (timeSinceLastOTP < minInterval) {
        const waitTime = Math.ceil((minInterval - timeSinceLastOTP) / 1000);
        res.status(429).json({
          success: false,
          message: `Please wait ${waitTime} seconds before requesting another OTP`
        });
        return;
      }
    }
    
    // Generate and save OTP
    const otp = user.generateOTP();
    await user.save();
    
    // Send OTP via SMS
    const otpSent = await sendOTP(mobileNumber, otp);
    
    if (!otpSent) {
      res.status(500).json({
        success: false,
        message: 'Failed to send OTP. Please try again.'
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        mobileNumber,
        expiresIn: config.OTP_EXPIRY_MINUTES * 60, // in seconds
        ...(config.NODE_ENV === 'development' && { otp }) // Only in development
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify OTP and login
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
export const verifyOTP = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { mobileNumber, otp } = req.body;
    
    // Validation
    if (!mobileNumber || !otp) {
      res.status(400).json({
        success: false,
        message: 'Mobile number and OTP are required'
      });
      return;
    }
    
    // Find user
    const user = await User.findOne({mobileNumber}).select('+otp +otpExpiry +otpAttempts');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    // Verify OTP
    if (!user.isOTPValid(otp)) {
      user.otpAttempts += 1;
      await user.save();
      
      const attemptsLeft = config.MAX_OTP_ATTEMPTS - user.otpAttempts;
      
      if (attemptsLeft <= 0) {
        res.status(403).json({
          success: false,
          message: 'Maximum OTP attempts exceeded. Please request a new OTP.'
        });
        return;
      }
      
      res.status(401).json({
        success: false,
        message: 'Invalid OTP',
        attemptsLeft
      });
      return;
    }
    
    // OTP verified successfully
    user.isVerified = true;
    user.lastLogin = new Date();
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpAttempts = 0;
    await user.save();
    
    // Generate tokens
    const token = generateToken((user as any)._id.toString(), 'user');
    const refreshToken = generateRefreshToken((user as any)._id.toString(), 'user');
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.getPublicProfile(),
        token,
        refreshToken,
        isNewUser: !user.isProfileComplete
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Complete user onboarding/registration
 * @route   POST /api/auth/complete-profile
 * @access  Private (User)
 */
export const completeProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      fullName,
      dateOfBirth,
      gender,
      occupation,
      email,
      password,
      address
    } = req.body;
    
    const user = await User.findById(req.user?.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    // Update profile
    if (fullName) user.fullName = fullName;
    if (dateOfBirth) user.dateOfBirth = new Date(dateOfBirth);
    if (gender) user.gender = gender;
    if (occupation) user.occupation = occupation;
    if (email) user.email = email;
    if (password) user.password = password;
    if (address) user.address = address;
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile completed successfully',
      data: {
        user: user.getPublicProfile()
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Google Sign-In
 * @route   POST /api/auth/google
 * @access  Public
 */
export const googleSignIn = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { googleId, email, name, profilePicture } = req.body;
    
    // Validation
    if (!googleId || !email) {
      res.status(400).json({
        success: false,
        message: 'Google ID and email are required'
      });
      return;
    }
    
    // Find or create user
    let user = await User.findByGoogleId(googleId);
    
    if (!user) {
      // Check if user exists with this email
      user = await User.findOne({ email });
      
      if (user) {
        // Link Google account to existing user
        user.googleId = googleId;
        user.googleEmail = email;
        if (profilePicture) user.profilePicture = profilePicture;
      } else {
        // Create new user
        user = await User.create({
          googleId,
          googleEmail: email,
          email,
          fullName: name,
          profilePicture,
          isVerified: true,
          mobileNumber: `GOOGLE_${Date.now()}` // Temporary, will be updated
        });
      }
    }
    
    user.lastLogin = new Date();
    await user.save();
    
    // Generate tokens
    const token = generateToken((user as any)._id.toString(), 'user');
    const refreshToken = generateRefreshToken((user as any)._id.toString(), 'user');
    
    res.status(200).json({
      success: true,
      message: 'Google sign-in successful',
      data: {
        user: user.getPublicProfile(),
        token,
        refreshToken,
        isNewUser: !user.isProfileComplete
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Password-based login (for users who set password)
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginWithPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { mobileNumber, email, password } = req.body;
    
    // Validation
    if ((!mobileNumber && !email) || !password) {
      res.status(400).json({
        success: false,
        message: 'Please provide mobile number/email and password'
      });
      return;
    }
    
    // Find user
    let user;
    if (mobileNumber) {
      user = await User.findOne({ mobileNumber }).select('+password');
    } else if (email) {
      user = await User.findOne({ email }).select('+password');
    }
    
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
      return;
    }
    
    // Check if user has password set
    if (!user.password) {
      res.status(400).json({
        success: false,
        message: 'Please login with OTP or set a password first'
      });
      return;
    }
    
    // Verify password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
      return;
    }
    
    // Check if user is active
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.'
      });
      return;
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    // Generate tokens
    const token = generateToken((user as any)._id.toString(), 'user');
    const refreshToken = generateRefreshToken((user as any)._id.toString(), 'user');
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.getPublicProfile(),
        token,
        refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==================== ADMIN AUTHENTICATION ====================

/**
 * @desc    Admin login
 * @route   POST /api/auth/admin/login
 * @access  Public
 */
export const adminLogin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
      return;
    }
    
    // Find admin
    const admin = await Admin.findOne({ email }).select('+password');
    
    if (!admin) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
      return;
    }
    
    // Check if admin is active
    if (!admin.isActive) {
      res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact super admin.'
      });
      return;
    }
    
    // Verify password
    const isMatch = await admin.comparePassword(password);
    
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
      return;
    }
    
    // Update last login
    admin.lastLogin = new Date();
    await admin.save();
    
    // Generate tokens
    const token = generateToken((admin as any)._id.toString(), 'admin');
    const refreshToken = generateRefreshToken((admin as any)._id.toString(), 'admin');

    
    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: {
        admin: admin.getPublicProfile(),
        token,
        refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==================== TOKEN MANAGEMENT ====================

/**
 * @desc    Refresh access token
 * @route   POST /api/auth/refresh-token
 * @access  Public
 */
export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
      return;
    }
    
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET) as {
      id: string;
      type: 'user' | 'admin';
    };
    
    // Generate new access token
    const newToken = generateToken(decoded.id, decoded.type);
    
    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        token: newToken
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token'
    });
  }
};

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // In a real implementation, you might want to:
    // 1. Blacklist the token
    // 2. Remove FCM token from user
    // 3. Clear any session data
    
    if (req.user?.type === 'user') {
      await User.findByIdAndUpdate(req.user.id, {
        $unset: { fcmToken: 1 }
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user/admin
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (req.user?.type === 'user') {
      const user = await User.findById(req.user.id).select('-password -otp -otpExpiry');
      
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }
      
      res.status(200).json({
        success: true,
        data: {
          type: 'user',
          user: user.getPublicProfile()
        }
      });
    } else if (req.user?.type === 'admin') {
      const admin = await Admin.findById(req.user.id).select('-password');
      
      if (!admin) {
        res.status(404).json({
          success: false,
          message: 'Admin not found'
        });
        return;
      }
      
      res.status(200).json({
        success: true,
        data: {
          type: 'admin',
          admin: admin.getPublicProfile()
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid user type'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update FCM token for push notifications
 * @route   PUT /api/auth/fcm-token
 * @access  Private (User)
 */
export const updateFCMToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { fcmToken } = req.body;
    
    if (!fcmToken) {
      res.status(400).json({
        success: false,
        message: 'FCM token is required'
      });
      return;
    }
    
    await User.findByIdAndUpdate(req.user?.id, { fcmToken });
    
    res.status(200).json({
      success: true,
      message: 'FCM token updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// ==================== EXPORT ALL CONTROLLERS ====================

export default {
  // User Authentication
  sendOTPToMobile,
  verifyOTP,
  completeProfile,
  googleSignIn,
  loginWithPassword,
  
  // Admin Authentication
  adminLogin,
  
  // Token Management
  refreshAccessToken,
  logout,
  getCurrentUser,
  updateFCMToken
};

/**
 * USAGE IN ROUTES:
 * 
 * import authController from './controllers/authController';
 * 
 * // User Authentication
 * router.post('/send-otp', authController.sendOTPToMobile);
 * router.post('/verify-otp', authController.verifyOTP);
 * router.post('/complete-profile', auth, authController.completeProfile);
 * router.post('/google', authController.googleSignIn);
 * router.post('/login', authController.loginWithPassword);
 * 
 * // Admin Authentication
 * router.post('/admin/login', authController.adminLogin);
 * 
 * // Token Management
 * router.post('/refresh-token', authController.refreshAccessToken);
 * router.post('/logout', auth, authController.logout);
 * router.get('/me', auth, authController.getCurrentUser);
 * router.put('/fcm-token', auth, authController.updateFCMToken);
 */