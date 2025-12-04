import jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from './constants';

/**
 * JWT Utilities
 * Generate, verify, and decode JWT tokens
 */

// ======================
// JWT CONFIGURATION
// ======================

const JWT_SECRET = process.env.JWT_SECRET || '3eb65b64d9ce9fb4275b4b44d60239af12969853d7bfaf65355ca65a5cb0fe12ceada3b5c4a2fe6901a5aa3833b48a916a1c48729f7a955bb98fae6c7dc6ccd6';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'c68dcb22d0d5fdbe8cf3663ef3f83a4cb5c3f3bd68542a3a1d8e6ba94c183864bd0f3aaab830394ce5b6664c6b868b27ab12c854679f7369175baa8722319237';

// ======================
// INTERFACES
// ======================

export interface JWTPayload {
  id: string;
  type: 'user' | 'admin';
  role?: string; // For admins only
  iat?: number;
  exp?: number;
}

export interface TokenResponse {
  token: string;
  expiresIn: string;
}

export interface VerifyResult {
  valid: boolean;
  payload?: JWTPayload;
  error?: string;
}

// ======================
// TOKEN GENERATION
// ======================

/**
 * @desc    Generate JWT access token
 * @param   id - User/Admin ID
 * @param   type - 'user' or 'admin'
 * @param   role - Admin role (optional)
 * @returns string - JWT token
 */
export const generateToken = (
  id: string,
  type: 'user' | 'admin' = 'user',
  role?: string
): string => {
  try {
    const payload: JWTPayload = {
      id,
      type,
    };

    // Add role if admin
    if (type === 'admin' && role) {
      payload.role = role;
    }

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return token;
  } catch (error: any) {
    console.error('❌ Error generating token:', error.message);
    throw new Error('Token generation failed');
  }
};

/**
 * @desc    Generate JWT refresh token
 * @param   id - User/Admin ID
 * @param   type - 'user' or 'admin'
 * @returns string - Refresh token
 */
export const generateRefreshToken = (
  id: string,
  type: 'user' | 'admin' = 'user'
): string => {
  try {
    const payload: JWTPayload = {
      id,
      type,
    };

    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    });

    return refreshToken;
  } catch (error: any) {
    console.error('❌ Error generating refresh token:', error.message);
    throw new Error('Refresh token generation failed');
  }
};

/**
 * @desc    Generate both access and refresh tokens
 * @param   id - User/Admin ID
 * @param   type - 'user' or 'admin'
 * @param   role - Admin role (optional)
 * @returns object - { accessToken, refreshToken }
 */
export const generateTokenPair = (
  id: string,
  type: 'user' | 'admin' = 'user',
  role?: string
): { accessToken: string; refreshToken: string } => {
  const accessToken = generateToken(id, type, role);
  const refreshToken = generateRefreshToken(id, type);

  return {
    accessToken,
    refreshToken,
  };
};

// ======================
// TOKEN VERIFICATION
// ======================

/**
 * @desc    Verify JWT access token
 * @param   token - JWT token
 * @returns VerifyResult
 */
export const verifyToken = (token: string): VerifyResult => {
  try {
    if (!token) {
      return {
        valid: false,
        error: 'No token provided',
      };
    }

    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;

    return {
      valid: true,
      payload: decoded,
    };
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return {
        valid: false,
        error: 'Token expired',
      };
    }

    if (error.name === 'JsonWebTokenError') {
      return {
        valid: false,
        error: 'Invalid token',
      };
    }

    return {
      valid: false,
      error: error.message || 'Token verification failed',
    };
  }
};

/**
 * @desc    Verify JWT refresh token
 * @param   refreshToken - Refresh token
 * @returns VerifyResult
 */
export const verifyRefreshToken = (refreshToken: string): VerifyResult => {
  try {
    if (!refreshToken) {
      return {
        valid: false,
        error: 'No refresh token provided',
      };
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as JWTPayload;

    return {
      valid: true,
      payload: decoded,
    };
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return {
        valid: false,
        error: 'Refresh token expired',
      };
    }

    if (error.name === 'JsonWebTokenError') {
      return {
        valid: false,
        error: 'Invalid refresh token',
      };
    }

    return {
      valid: false,
      error: error.message || 'Refresh token verification failed',
    };
  }
};

// ======================
// TOKEN DECODING
// ======================

/**
 * @desc    Decode JWT token without verification
 * @param   token - JWT token
 * @returns JWTPayload | null
 */
export const decodeToken = (token: string): JWTPayload | null => {
  try {
    if (!token) {
      return null;
    }

    const decoded = jwt.decode(token) as JWTPayload;
    return decoded;
  } catch (error: any) {
    console.error('❌ Error decoding token:', error.message);
    return null;
  }
};

/**
 * @desc    Get token expiry date
 * @param   token - JWT token
 * @returns Date | null
 */
export const getTokenExpiry = (token: string): Date | null => {
  try {
    const decoded = decodeToken(token);
    
    if (!decoded || !decoded.exp) {
      return null;
    }

    // Convert Unix timestamp to Date
    return new Date(decoded.exp * 1000);
  } catch (error: any) {
    console.error('❌ Error getting token expiry:', error.message);
    return null;
  }
};

/**
 * @desc    Check if token is expired
 * @param   token - JWT token
 * @returns boolean
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    const expiry = getTokenExpiry(token);
    
    if (!expiry) {
      return true;
    }

    return expiry < new Date();
  } catch (error: any) {
    return true;
  }
};

/**
 * @desc    Get time until token expires (in seconds)
 * @param   token - JWT token
 * @returns number | null - Seconds until expiry
 */
export const getTimeUntilExpiry = (token: string): number | null => {
  try {
    const expiry = getTokenExpiry(token);
    
    if (!expiry) {
      return null;
    }

    const now = new Date();
    const diffMs = expiry.getTime() - now.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);

    return diffSeconds > 0 ? diffSeconds : 0;
  } catch (error: any) {
    return null;
  }
};

// ======================
// TOKEN EXTRACTION
// ======================

/**
 * @desc    Extract token from Authorization header
 * @param   authHeader - Authorization header value
 * @returns string | null - Token or null
 */
export const extractTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader) {
    return null;
  }

  // Format: "Bearer <token>"
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // If no Bearer prefix, return the header as-is
  return authHeader;
};

// ======================
// TOKEN REFRESH
// ======================

/**
 * @desc    Refresh access token using refresh token
 * @param   refreshToken - Refresh token
 * @returns string | null - New access token
 */
export const refreshAccessToken = (refreshToken: string): string | null => {
  try {
    const verification = verifyRefreshToken(refreshToken);

    if (!verification.valid || !verification.payload) {
      return null;
    }

    // Generate new access token
    const newAccessToken = generateToken(
      verification.payload.id,
      verification.payload.type,
      verification.payload.role
    );

    return newAccessToken;
  } catch (error: any) {
    console.error('❌ Error refreshing token:', error.message);
    return null;
  }
};

// ======================
// BLACKLIST SUPPORT
// ======================

// In-memory token blacklist (use Redis in production)
const tokenBlacklist = new Set<string>();

/**
 * @desc    Add token to blacklist
 * @param   token - JWT token to blacklist
 */
export const blacklistToken = (token: string): void => {
  try {
    tokenBlacklist.add(token);
    console.log('✅ Token added to blacklist');
  } catch (error: any) {
    console.error('❌ Error blacklisting token:', error.message);
  }
};

/**
 * @desc    Check if token is blacklisted
 * @param   token - JWT token
 * @returns boolean
 */
export const isTokenBlacklisted = (token: string): boolean => {
  return tokenBlacklist.has(token);
};

/**
 * @desc    Remove token from blacklist
 * @param   token - JWT token
 */
export const removeFromBlacklist = (token: string): void => {
  tokenBlacklist.delete(token);
};

/**
 * @desc    Clear all blacklisted tokens
 */
export const clearBlacklist = (): void => {
  tokenBlacklist.clear();
  console.log('✅ Token blacklist cleared');
};

/**
 * @desc    Get blacklist size
 * @returns number
 */
export const getBlacklistSize = (): number => {
  return tokenBlacklist.size;
};

// ======================
// UTILITY FUNCTIONS
// ======================

/**
 * @desc    Get token payload without verification
 * @param   token - JWT token
 * @returns object | null - Token payload
 */
export const getTokenPayload = (token: string): JWTPayload | null => {
  return decodeToken(token);
};

/**
 * @desc    Get user ID from token
 * @param   token - JWT token
 * @returns string | null - User ID
 */
export const getUserIdFromToken = (token: string): string | null => {
  const payload = getTokenPayload(token);
  return payload ? payload.id : null;
};

/**
 * @desc    Get user type from token
 * @param   token - JWT token
 * @returns 'user' | 'admin' | null
 */
export const getUserTypeFromToken = (token: string): 'user' | 'admin' | null => {
  const payload = getTokenPayload(token);
  return payload ? payload.type : null;
};

/**
 * @desc    Get admin role from token
 * @param   token - JWT token
 * @returns string | null - Admin role
 */
export const getAdminRoleFromToken = (token: string): string | null => {
  const payload = getTokenPayload(token);
  return payload?.role || null;
};

/**
 * @desc    Validate JWT secret is configured
 * @returns boolean
 */
export const isJWTConfigured = (): boolean => {
  return (
    JWT_SECRET !== 'your-super-secret-jwt-key-change-this-in-production' &&
    JWT_REFRESH_SECRET !== 'your-super-secret-refresh-key-change-this-in-production'
  );
};

// ======================
// EXPORT ALL
// ======================

export default {
  generateToken,
  generateRefreshToken,
  generateTokenPair,
  verifyToken,
  verifyRefreshToken,
  decodeToken,
  getTokenExpiry,
  isTokenExpired,
  getTimeUntilExpiry,
  extractTokenFromHeader,
  refreshAccessToken,
  blacklistToken,
  isTokenBlacklisted,
  removeFromBlacklist,
  clearBlacklist,
  getBlacklistSize,
  getTokenPayload,
  getUserIdFromToken,
  getUserTypeFromToken,
  getAdminRoleFromToken,
  isJWTConfigured,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Generate token during login:
 *    import { generateToken } from '../utils/jwt';
 *    
 *    export const login = async (req, res, next) => {
 *      const user = await User.findOne({ email: req.body.email });
 *      
 *      // Generate token
 *      const token = generateToken(user._id.toString(), 'user');
 *      
 *      res.json({
 *        success: true,
 *        token: token,
 *        user: user,
 *      });
 *    };
 * 
 * 2. Generate token pair (access + refresh):
 *    import { generateTokenPair } from '../utils/jwt';
 *    
 *    const { accessToken, refreshToken } = generateTokenPair(user._id.toString(), 'user');
 *    
 *    res.json({
 *      success: true,
 *      accessToken: accessToken,
 *      refreshToken: refreshToken,
 *    });
 * 
 * 3. Verify token in middleware:
 *    import { verifyToken, extractTokenFromHeader } from '../utils/jwt';
 *    
 *    export const auth = (req, res, next) => {
 *      const token = extractTokenFromHeader(req.headers.authorization);
 *      
 *      if (!token) {
 *        throw new AppError('No token provided', 401);
 *      }
 *      
 *      const verification = verifyToken(token);
 *      
 *      if (!verification.valid) {
 *        throw new AppError(verification.error || 'Invalid token', 401);
 *      }
 *      
 *      req.user = {
 *        id: verification.payload!.id,
 *        type: verification.payload!.type,
 *        role: verification.payload!.role,
 *      };
 *      
 *      next();
 *    };
 * 
 * 4. Refresh token:
 *    import { refreshAccessToken } from '../utils/jwt';
 *    
 *    export const refreshToken = async (req, res, next) => {
 *      const { refreshToken } = req.body;
 *      
 *      const newAccessToken = refreshAccessToken(refreshToken);
 *      
 *      if (!newAccessToken) {
 *        throw new AppError('Invalid or expired refresh token', 401);
 *      }
 *      
 *      res.json({
 *        success: true,
 *        accessToken: newAccessToken,
 *      });
 *    };
 * 
 * 5. Blacklist token on logout:
 *    import { blacklistToken, extractTokenFromHeader } from '../utils/jwt';
 *    
 *    export const logout = async (req, res, next) => {
 *      const token = extractTokenFromHeader(req.headers.authorization);
 *      
 *      if (token) {
 *        blacklistToken(token);
 *      }
 *      
 *      res.json({
 *        success: true,
 *        message: 'Logged out successfully',
 *      });
 *    };
 * 
 * 6. Check if token is expired:
 *    import { isTokenExpired, getTimeUntilExpiry } from '../utils/jwt';
 *    
 *    if (isTokenExpired(token)) {
 *      console.log('Token has expired');
 *    }
 *    
 *    const secondsLeft = getTimeUntilExpiry(token);
 *    console.log(`Token expires in ${secondsLeft} seconds`);
 * 
 * 7. Admin login with role:
 *    import { generateToken } from '../utils/jwt';
 *    
 *    const admin = await Admin.findOne({ email: req.body.email });
 *    const token = generateToken(admin._id.toString(), 'admin', admin.role);
 *    
 *    res.json({ success: true, token });
 * 
 * 8. Get user ID from token:
 *    import { getUserIdFromToken } from '../utils/jwt';
 *    
 *    const userId = getUserIdFromToken(token);
 *    const user = await User.findById(userId);
 * 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Install dependencies:
 *    npm install jsonwebtoken
 *    npm install --save-dev @types/jsonwebtoken
 * 
 * 2. Add to .env:
 *    JWT_SECRET=your-super-secret-jwt-key-min-32-characters
 *    JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-characters
 *    
 *    Generate secrets:
 *    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
 * 
 * 
 * JWT CONFIGURATION:
 * 
 * Access Token:
 * - Expires in: 7 days (JWT_EXPIRES_IN)
 * - Used for: API authentication
 * - Short-lived for security
 * 
 * Refresh Token:
 * - Expires in: 30 days (REFRESH_TOKEN_EXPIRES_IN)
 * - Used for: Refreshing access tokens
 * - Long-lived for convenience
 * 
 * 
 * TOKEN STRUCTURE:
 * 
 * {
 *   "id": "507f1f77bcf86cd799439011",
 *   "type": "user",              // or "admin"
 *   "role": "super_admin",        // only for admins
 *   "iat": 1699888888,           // issued at
 *   "exp": 1700493688            // expires at
 * }
 * 
 * 
 * AUTHORIZATION HEADER:
 * 
 * Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * 
 * 
 * TOKEN FLOW:
 * 
 * 1. Login:
 *    User → Login → Generate Token → Return Token
 * 
 * 2. API Request:
 *    Client → Add Token to Header → Verify Token → Access Resource
 * 
 * 3. Token Expiry:
 *    Client → Token Expired → Use Refresh Token → Get New Access Token
 * 
 * 4. Logout:
 *    Client → Logout → Blacklist Token → Remove Token
 * 
 * 
 * ERROR HANDLING:
 * 
 * TokenExpiredError:
 * - Token has expired
 * - User needs to login again or refresh token
 * 
 * JsonWebTokenError:
 * - Invalid token format
 * - Token tampered with
 * - Wrong secret used
 * 
 * 
 * BLACKLIST (IMPORTANT):
 * 
 * Current: In-memory Set (development only)
 * Production: Use Redis
 * 
 * Why Blacklist?
 * - Logout users immediately
 * - Revoke compromised tokens
 * - Force password change
 * 
 * Example with Redis:
 * await redis.set(`blacklist:${token}`, '1', 'EX', timeUntilExpiry);
 * 
 * 
 * SECURITY BEST PRACTICES:
 * 
 * ✅ Use strong, random secrets (min 32 chars)
 * ✅ Store secrets in .env (never in code)
 * ✅ Use HTTPS only in production
 * ✅ Set appropriate expiry times
 * ✅ Implement token refresh mechanism
 * ✅ Blacklist tokens on logout
 * ✅ Use different secrets for access/refresh
 * ❌ Don't store sensitive data in JWT
 * ❌ Don't use JWT for sessions (use for stateless auth)
 * ❌ Don't expose secrets in client-side code
 * ❌ Don't trust client-provided JWTs without verification
 * 
 * 
 * TESTING:
 * 
 * Test token generation:
 * import { generateToken, verifyToken } from '../utils/jwt';
 * 
 * const token = generateToken('user123', 'user');
 * console.log('Token:', token);
 * 
 * const verification = verifyToken(token);
 * console.log('Valid:', verification.valid);
 * console.log('Payload:', verification.payload);
 * 
 * 
 * REFRESH TOKEN FLOW:
 * 
 * 1. Login: Return both access & refresh tokens
 * 2. Store refresh token securely (HttpOnly cookie or secure storage)
 * 3. Use access token for API calls
 * 4. When access token expires:
 *    - Send refresh token to /api/auth/refresh-token
 *    - Get new access token
 *    - Continue using new access token
 * 5. When refresh token expires:
 *    - User must login again
 */