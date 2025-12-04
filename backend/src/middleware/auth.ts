import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/env';

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user/admin to request
 */

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role?: string;
        type: 'user' | 'admin';
      };
    }
  }
}

interface JWTPayload {
  id: string;
  role?: string;
  type: 'user' | 'admin';
  iat?: number;
  exp?: number;
}

/**
 * @desc    Verify JWT token and authenticate user/admin
 * @access  Protected routes
 */
export const auth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
      return;
    }

    // Extract token
    const token = authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token format.',
      });
      return;
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, config.jwt.secret) as JWTPayload;

      // Attach user/admin to request
      req.user = {
        id: decoded.id,
        role: decoded.role,
        type: decoded.type,
      };

      // Load user/admin from database to check if still active
      if (decoded.type === 'user') {
        const User = require('../models/User').default;
        const user = await User.findById(decoded.id).select('isActive isVerified');

        if (!user) {
          res.status(401).json({
            success: false,
            message: 'User not found. Please login again.',
          });
          return;
        }

        if (!user.isActive) {
          res.status(403).json({
            success: false,
            message: 'Your account has been deactivated. Please contact support.',
          });
          return;
        }

        // Optional: Check if user is verified (uncomment if needed)
        // if (!user.isVerified) {
        //   res.status(403).json({
        //     success: false,
        //     message: 'Please verify your account to continue.',
        //   });
        //   return;
        // }
      } else if (decoded.type === 'admin') {
        const Admin = require('../models/Admin').default;
        const admin = await Admin.findById(decoded.id).select('isActive role');

        if (!admin) {
          res.status(401).json({
            success: false,
            message: 'Admin not found. Please login again.',
          });
          return;
        }

        if (!admin.isActive) {
          res.status(403).json({
            success: false,
            message: 'Your admin account has been deactivated.',
          });
          return;
        }

        // Update role in request (in case it changed)
        req.user.role = admin.role;
      }

      // Continue to next middleware
      next();
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        res.status(401).json({
          success: false,
          message: 'Token expired. Please login again.',
          error: 'TOKEN_EXPIRED',
        });
        return;
      }

      if (error.name === 'JsonWebTokenError') {
        res.status(401).json({
          success: false,
          message: 'Invalid token. Please login again.',
          error: 'INVALID_TOKEN',
        });
        return;
      }

      throw error;
    }
  } catch (error: any) {
    console.error('Auth Middleware Error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error occurred.',
    });
  }
};

/**
 * @desc    Optional authentication - doesn't fail if no token
 * @access  Public routes that benefit from knowing user
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user
      next();
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      next();
      return;
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret) as JWTPayload;

      req.user = {
        id: decoded.id,
        role: decoded.role,
        type: decoded.type,
      };

      // Verify user/admin still exists and is active
      if (decoded.type === 'user') {
        const User = require('../models/User').default;
        const user = await User.findById(decoded.id).select('isActive');

        if (!user || !user.isActive) {
          req.user = undefined;
        }
      } else if (decoded.type === 'admin') {
        const Admin = require('../models/Admin').default;
        const admin = await Admin.findById(decoded.id).select('isActive role');

        if (!admin || !admin.isActive) {
          req.user = undefined;
        } else {
          req.user.role = admin.role;
        }
      }
    } catch (error) {
      // Invalid token, continue without user
      req.user = undefined;
    }

    next();
  } catch (error) {
    console.error('Optional Auth Middleware Error:', error);
    next();
  }
};

/**
 * @desc    Check if user is authenticated (simpler version)
 * @access  Protected routes
 */
export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required. Please login.',
    });
    return;
  }

  next();
};

/**
 * @desc    Check if authenticated user is a regular user (not admin)
 * @access  User-only routes
 */
export const requireUser = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
    return;
  }

  if (req.user.type !== 'user') {
    res.status(403).json({
      success: false,
      message: 'This action is only available to regular users.',
    });
    return;
  }

  next();
};

/**
 * @desc    Check if authenticated user is an admin
 * @access  Admin-only routes
 */
export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
    return;
  }

  if (req.user.type !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Admin access required.',
    });
    return;
  }

  next();
};

/**
 * @desc    Generate JWT token
 * @param   userId - User/Admin ID
 * @param   type - 'user' or 'admin'
 * @param   role - Admin role (optional)
 * @returns JWT token string
 */
export const generateToken = (
  userId: string,
  type: 'user' | 'admin',
  role?: string
): string => {
  const payload: JWTPayload = {
    id: userId,
    type,
  };

  if (role) {
    payload.role = role;
  }

  return jwt.sign(
    payload,
    config.jwt.secret as jwt.Secret,
    {
      expiresIn: config.jwt.expiresIn as jwt.SignOptions["expiresIn"],
    }
  );
  };

/**
 * @desc    Generate refresh token
 * @param   userId - User/Admin ID
 * @param   type - 'user' or 'admin'
 * @returns Refresh token string
 */
export const generateRefreshToken = (
  userId: string,
  type: 'user' | 'admin'
): string => {
  const payload: JWTPayload = {
    id: userId,
    type,
  };

  return jwt.sign(payload, config.jwt.refreshSecret || config.jwt.secret, {
    expiresIn: '30d', // Refresh tokens last longer
  });
};

/**
 * @desc    Verify refresh token
 * @param   token - Refresh token
 * @returns Decoded payload
 */
export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(
    token,
    config.jwt.refreshSecret || config.jwt.secret
  ) as JWTPayload;
};

export default {
  auth,
  optionalAuth,
  requireAuth,
  requireUser,
  requireAdmin,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Protect a route (require authentication):
 *    router.get('/profile', auth, getProfile);
 * 
 * 2. Optional authentication (user data if available):
 *    router.get('/public-data', optionalAuth, getPublicData);
 * 
 * 3. User-only route:
 *    router.post('/coupon/generate', auth, requireUser, generateCoupon);
 * 
 * 4. Admin-only route:
 *    router.get('/admin/dashboard', auth, requireAdmin, getDashboard);
 * 
 * 5. Generate token in controller:
 *    import { generateToken } from '../middleware/auth';
 *    const token = generateToken(user.id, 'user');
 * 
 * 6. Generate admin token:
 *    const token = generateToken(admin.id, 'admin', admin.role);
 * 
 * 
 * TOKEN FORMAT IN REQUESTS:
 * Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * 
 * 
 * ERROR RESPONSES:
 * - 401: Unauthorized (no token, invalid token, expired token)
 * - 403: Forbidden (account deactivated, insufficient permissions)
 * - 500: Server error
 */