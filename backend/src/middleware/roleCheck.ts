import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

/**
 * Role Check Middleware
 * Checks if authenticated user/admin has required role or permissions
 */

// Admin roles hierarchy (highest to lowest)
export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  SUB_ADMIN = 'sub_admin',
}

// Role hierarchy levels
const roleHierarchy: Record<AdminRole, number> = {
  [AdminRole.SUPER_ADMIN]: 3,
  [AdminRole.ADMIN]: 2,
  [AdminRole.SUB_ADMIN]: 1,
};

/**
 * @desc    Check if user has specific admin role
 * @param   requiredRole - Required admin role
 * @returns Middleware function
 */
export const checkRole = (...requiredRoles: string[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      // Check if user is an admin
      if (req.user.type !== 'admin') {
        throw new AppError('Admin access required', 403);
      }

      // Check if user has required role
      if (!req.user.role || !requiredRoles.includes(req.user.role)) {
        throw new AppError(
          `Access denied. Required role: ${requiredRoles.join(' or ')}`,
          403
        );
      }

      // Load full admin details to verify status
      const Admin = require('../models/Admin').default;
      const admin = await Admin.findById(req.user.id).select('isActive role');

      if (!admin) {
        throw new AppError('Admin account not found', 404);
      }

      if (!admin.isActive) {
        throw new AppError('Admin account is deactivated', 403);
      }

      // Update role in request (in case it changed)
      req.user.role = admin.role;

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * @desc    Check if user has minimum role level (includes higher roles)
 * @param   minRole - Minimum required role
 * @returns Middleware function
 */
export const checkMinRole = (minRole: AdminRole) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.type !== 'admin') {
        throw new AppError('Admin access required', 403);
      }

      if (!req.user.role) {
        throw new AppError('Role not found', 403);
      }

      const userRoleLevel = roleHierarchy[req.user.role as AdminRole];
      const minRoleLevel = roleHierarchy[minRole];

      if (!userRoleLevel || userRoleLevel < minRoleLevel) {
        throw new AppError(
          `Access denied. Minimum required role: ${minRole}`,
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * @desc    Check if user has specific permission
 * @param   permission - Required permission name
 * @returns Middleware function
 */
export const checkPermission = (permission: string) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.type !== 'admin') {
        throw new AppError('Admin access required', 403);
      }

      // Load admin with permissions
      const Admin = require('../models/Admin').default;
      const admin = await Admin.findById(req.user.id).select(
        'isActive role permissions'
      );

      if (!admin) {
        throw new AppError('Admin account not found', 404);
      }

      if (!admin.isActive) {
        throw new AppError('Admin account is deactivated', 403);
      }

      // Check if admin has permission
      if (!admin.hasPermission(permission)) {
        throw new AppError(
          `Access denied. Required permission: ${permission}`,
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * @desc    Check if user has any of the specified permissions
 * @param   permissions - Array of permission names
 * @returns Middleware function
 */
export const checkAnyPermission = (...permissions: string[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.type !== 'admin') {
        throw new AppError('Admin access required', 403);
      }

      const Admin = require('../models/Admin').default;
      const admin = await Admin.findById(req.user.id).select(
        'isActive role permissions'
      );

      if (!admin) {
        throw new AppError('Admin account not found', 404);
      }

      if (!admin.isActive) {
        throw new AppError('Admin account is deactivated', 403);
      }

      // Check if admin has any of the required permissions
      const hasPermission = permissions.some((permission) =>
        admin.hasPermission(permission)
      );

      if (!hasPermission) {
        throw new AppError(
          `Access denied. Required permissions: ${permissions.join(' or ')}`,
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * @desc    Check if user has all specified permissions
 * @param   permissions - Array of permission names
 * @returns Middleware function
 */
export const checkAllPermissions = (...permissions: string[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.type !== 'admin') {
        throw new AppError('Admin access required', 403);
      }

      const Admin = require('../models/Admin').default;
      const admin = await Admin.findById(req.user.id).select(
        'isActive role permissions'
      );

      if (!admin) {
        throw new AppError('Admin account not found', 404);
      }

      if (!admin.isActive) {
        throw new AppError('Admin account is deactivated', 403);
      }

      // Check if admin has all required permissions
      const hasAllPermissions = permissions.every((permission) =>
        admin.hasPermission(permission)
      );

      if (!hasAllPermissions) {
        throw new AppError(
          `Access denied. Required permissions: ${permissions.join(' and ')}`,
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * @desc    Check if user can access specific resource
 * @param   resource - Resource type (e.g., 'darshan', 'coupon')
 * @param   action - Action type (e.g., 'upload', 'delete')
 * @returns Middleware function
 */
export const checkResourceAccess = (resource: string, action: string) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.type !== 'admin') {
        throw new AppError('Admin access required', 403);
      }

      const Admin = require('../models/Admin').default;
      const admin = await Admin.findById(req.user.id).select(
        'isActive role permissions'
      );

      if (!admin) {
        throw new AppError('Admin account not found', 404);
      }

      if (!admin.isActive) {
        throw new AppError('Admin account is deactivated', 403);
      }

      // Check resource access
      if (!admin.canAccessResource(resource, action)) {
        throw new AppError(
          `Access denied. Cannot ${action} ${resource}`,
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * @desc    Super admin only access
 * @returns Middleware function
 */
export const superAdminOnly = checkRole(AdminRole.SUPER_ADMIN);

/**
 * @desc    Admin or higher access
 * @returns Middleware function
 */
export const adminOnly = checkMinRole(AdminRole.ADMIN);

/**
 * @desc    Sub-admin or higher access (all admins)
 * @returns Middleware function
 */
export const anyAdmin = checkMinRole(AdminRole.SUB_ADMIN);

export default {
  checkRole,
  checkMinRole,
  checkPermission,
  checkAnyPermission,
  checkAllPermissions,
  checkResourceAccess,
  superAdminOnly,
  adminOnly,
  anyAdmin,
  AdminRole,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Check specific role:
 *    import { checkRole } from '../middleware/roleCheck';
 *    router.post('/admin/create', auth, checkRole('super_admin'), createAdmin);
 * 
 * 2. Check multiple roles (any one):
 *    router.get('/dashboard', auth, checkRole('super_admin', 'admin'), getDashboard);
 * 
 * 3. Check minimum role level:
 *    import { checkMinRole, AdminRole } from '../middleware/roleCheck';
 *    router.put('/settings', auth, checkMinRole(AdminRole.ADMIN), updateSettings);
 * 
 * 4. Check specific permission:
 *    import { checkPermission } from '../middleware/roleCheck';
 *    router.post('/darshan/upload', auth, checkPermission('canUploadDarshan'), uploadDarshan);
 * 
 * 5. Check any permission:
 *    import { checkAnyPermission } from '../middleware/roleCheck';
 *    router.get('/reports', auth, checkAnyPermission('canViewAnalytics', 'canExportData'), getReports);
 * 
 * 6. Check all permissions:
 *    import { checkAllPermissions } from '../middleware/roleCheck';
 *    router.delete('/data', auth, checkAllPermissions('canManageData', 'canDeleteData'), deleteData);
 * 
 * 7. Check resource access:
 *    import { checkResourceAccess } from '../middleware/roleCheck';
 *    router.post('/darshan/upload', auth, checkResourceAccess('darshan', 'upload'), uploadDarshan);
 * 
 * 8. Use predefined shortcuts:
 *    import { superAdminOnly, adminOnly, anyAdmin } from '../middleware/roleCheck';
 *    router.post('/admin/create', auth, superAdminOnly, createAdmin);
 *    router.put('/admin/update', auth, adminOnly, updateAdmin);
 *    router.get('/admin/list', auth, anyAdmin, listAdmins);
 * 
 * 
 * ROLE HIERARCHY:
 * 
 * Super Admin (Level 3)
 *   └── Can do everything
 *       ├── Manage all admins
 *       ├── Manage all users
 *       ├── Access all data
 *       └── Change system settings
 * 
 * Admin (Level 2)
 *   └── Can manage content
 *       ├── Upload darshan
 *       ├── Upload lectures
 *       ├── Manage coupons
 *       ├── Manage events
 *       └── View all data
 * 
 * Sub-Admin (Level 1)
 *   └── Limited access
 *       ├── Scan coupons
 *       ├── View coupons
 *       └── Basic operations
 * 
 * 
 * COMMON PERMISSIONS:
 * 
 * User Management:
 * - canManageUsers
 * - canViewUsers
 * 
 * Admin Management:
 * - canManageAdmins
 * - canViewAdmins
 * 
 * Coupon Management:
 * - canGenerateCoupons
 * - canScanCoupons
 * - canManageCoupons
 * - canViewCoupons
 * 
 * Darshan Management:
 * - canUploadDarshan
 * - canDeleteDarshan
 * - canViewDarshan
 * 
 * Content Management:
 * - canManageEvents
 * - canManageFestivals
 * - canUploadLectures
 * - canManageBooks
 * 
 * Analytics:
 * - canViewAnalytics
 * - canExportData
 * 
 * Settings:
 * - canManageSettings
 * 
 * 
 * ERROR RESPONSES:
 * 
 * 401 Unauthorized:
 * {
 *   "success": false,
 *   "message": "Authentication required"
 * }
 * 
 * 403 Forbidden - No role:
 * {
 *   "success": false,
 *   "message": "Admin access required"
 * }
 * 
 * 403 Forbidden - Wrong role:
 * {
 *   "success": false,
 *   "message": "Access denied. Required role: super_admin"
 * }
 * 
 * 403 Forbidden - No permission:
 * {
 *   "success": false,
 *   "message": "Access denied. Required permission: canUploadDarshan"
 * }
 * 
 * 403 Forbidden - Account deactivated:
 * {
 *   "success": false,
 *   "message": "Admin account is deactivated"
 * }
 */