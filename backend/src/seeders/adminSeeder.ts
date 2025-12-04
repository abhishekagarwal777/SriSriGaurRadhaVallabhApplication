import Admin from '../models/Admin';
import { hashPassword } from '../utils/hash';
import { success, error, info } from '../utils/logger';

/**
 * Admin Seeder
 * Create initial admin users for the system
 */

// ======================
// ADMIN DATA
// ======================

const adminUsers = [
  {
    fullName: 'Super Admin',
    email: 'superadmin@iskonbhopal.com',
    password: 'SuperAdmin@2025',
    role: 'super_admin',
    mobileNumber: '9999999999',
    permissions: {
      canManageAdmins: true,
      canManageUsers: true,
      canManageCoupons: true,
      canScanCoupons: true,
      canViewCoupons: true,
      canManageFestivals: true,
      canManageEvents: true,
      canUploadDarshan: true,
      canDeleteDarshan: true,
      canViewDarshan: true,
      canUploadLectures: true,
      canManageBooks: true,
      canViewAnalytics: true,
      canExportData: true,
      canManageSettings: true,
      canManageSankirtan: true,
    },
    isActive: true,
  },
  {
    fullName: 'Admin User',
    email: 'admin@iskonbhopal.com',
    password: 'Admin@2025',
    role: 'admin',
    mobileNumber: '9999999998',
    permissions: {
      canManageAdmins: false,
      canManageUsers: true,
      canManageCoupons: true,
      canScanCoupons: true,
      canViewCoupons: true,
      canManageFestivals: true,
      canManageEvents: true,
      canUploadDarshan: true,
      canDeleteDarshan: true,
      canViewDarshan: true,
      canUploadLectures: true,
      canManageBooks: true,
      canViewAnalytics: true,
      canExportData: false,
      canManageSettings: false,
      canManageSankirtan: true,
    },
    isActive: true,
  },
  {
    fullName: 'Sub Admin',
    email: 'subadmin@iskonbhopal.com',
    password: 'SubAdmin@2025',
    role: 'sub_admin',
    mobileNumber: '9999999997',
    permissions: {
      canManageAdmins: false,
      canManageUsers: false,
      canManageCoupons: false,
      canScanCoupons: true,
      canViewCoupons: true,
      canManageFestivals: false,
      canManageEvents: false,
      canUploadDarshan: false,
      canDeleteDarshan: false,
      canViewDarshan: true,
      canUploadLectures: false,
      canManageBooks: false,
      canViewAnalytics: false,
      canExportData: false,
      canManageSettings: false,
      canManageSankirtan: false,
    },
    isActive: true,
  },
];

// ======================
// SEEDER FUNCTIONS
// ======================

/**
 * @desc    Seed admin users
 * @returns Promise<void>
 */
export const seedAdmins = async (): Promise<void> => {
  try {
    await info('Starting admin seeder...');

    // Check if admins already exist
    const existingAdmins = await Admin.countDocuments();

    if (existingAdmins > 0) {
      await info(`Admins already exist (${existingAdmins} found). Skipping seed.`);
      return;
    }

    // Hash passwords and create admins
    const adminsToCreate = await Promise.all(
      adminUsers.map(async (admin) => {
        const hashedPassword = await hashPassword(admin.password);
        return {
          ...admin,
          password: hashedPassword,
        };
      })
    );

    // Insert admins
    const createdAdmins = await Admin.insertMany(adminsToCreate);

    await success(`✅ Successfully created ${createdAdmins.length} admin users`);
    
    // Log credentials for initial setup
    console.log('\n========================================');
    console.log('📋 ADMIN CREDENTIALS (SAVE THESE!)');
    console.log('========================================\n');
    
    adminUsers.forEach((admin) => {
      console.log(`${admin.role.toUpperCase()}:`);
      console.log(`  Email: ${admin.email}`);
      console.log(`  Password: ${admin.password}`);
      console.log(`  Mobile: ${admin.mobileNumber}\n`);
    });
    
    console.log('========================================');
    console.log('⚠️  IMPORTANT: Change these passwords after first login!');
    console.log('========================================\n');

  } catch (err: any) {
    await error('Error seeding admins', err);
    throw err;
  }
};

/**
 * @desc    Clear all admins (use with caution!)
 * @returns Promise<void>
 */
export const clearAdmins = async (): Promise<void> => {
  try {
    await info('Clearing all admins...');
    
    const result = await Admin.deleteMany({});
    
    await success(`✅ Deleted ${result.deletedCount} admin users`);
  } catch (err: any) {
    await error('Error clearing admins', err);
    throw err;
  }
};

/**
 * @desc    Re-seed admins (clear and recreate)
 * @returns Promise<void>
 */
export const reseedAdmins = async (): Promise<void> => {
  try {
    await info('Re-seeding admins...');
    
    await clearAdmins();
    await seedAdmins();
    
    await success('✅ Admin re-seeding completed');
  } catch (err: any) {
    await error('Error re-seeding admins', err);
    throw err;
  }
};

/**
 * @desc    Update admin permissions
 * @param   email - Admin email
 * @param   permissions - New permissions
 * @returns Promise<void>
 */
export const updateAdminPermissions = async (
  email: string,
  permissions: any
): Promise<void> => {
  try {
    const admin = await Admin.findOne({ email });

    if (!admin) {
      throw new Error(`Admin not found: ${email}`);
    }

    admin.permissions = { ...admin.permissions, ...permissions };
    await admin.save();

    await success(`✅ Updated permissions for ${email}`);
  } catch (err: any) {
    await error('Error updating admin permissions', err);
    throw err;
  }
};

/**
 * @desc    Create custom admin
 * @param   adminData - Admin data
 * @returns Promise<void>
 */
export const createAdmin = async (adminData: {
  fullName: string;
  email: string;
  password: string;
  role: 'super_admin' | 'admin' | 'sub_admin';
  mobileNumber: string;
  permissions?: any;
}): Promise<void> => {
  try {
    // Check if admin already exists
    const existing = await Admin.findOne({ email: adminData.email });

    if (existing) {
      await info(`Admin already exists: ${adminData.email}`);
      return;
    }

    // Hash password
    const hashedPassword = await hashPassword(adminData.password);

    // Default permissions based on role
    let defaultPermissions = {};

    if (adminData.role === 'super_admin') {
      defaultPermissions = {
        canManageAdmins: true,
        canManageUsers: true,
        canManageCoupons: true,
        canScanCoupons: true,
        canViewCoupons: true,
        canManageFestivals: true,
        canManageEvents: true,
        canUploadDarshan: true,
        canDeleteDarshan: true,
        canViewDarshan: true,
        canUploadLectures: true,
        canManageBooks: true,
        canViewAnalytics: true,
        canExportData: true,
        canManageSettings: true,
        canManageSankirtan: true,
      };
    } else if (adminData.role === 'admin') {
      defaultPermissions = {
        canManageAdmins: false,
        canManageUsers: true,
        canManageCoupons: true,
        canScanCoupons: true,
        canViewCoupons: true,
        canManageFestivals: true,
        canManageEvents: true,
        canUploadDarshan: true,
        canDeleteDarshan: true,
        canViewDarshan: true,
        canUploadLectures: true,
        canManageBooks: true,
        canViewAnalytics: true,
        canExportData: false,
        canManageSettings: false,
        canManageSankirtan: true,
      };
    } else {
      // sub_admin
      defaultPermissions = {
        canManageAdmins: false,
        canManageUsers: false,
        canManageCoupons: false,
        canScanCoupons: true,
        canViewCoupons: true,
        canManageFestivals: false,
        canManageEvents: false,
        canUploadDarshan: false,
        canDeleteDarshan: false,
        canViewDarshan: true,
        canUploadLectures: false,
        canManageBooks: false,
        canViewAnalytics: false,
        canExportData: false,
        canManageSettings: false,
        canManageSankirtan: false,
      };
    }

    // Create admin
    await Admin.create({
      fullName: adminData.fullName,
      email: adminData.email,
      password: hashedPassword,
      role: adminData.role,
      mobileNumber: adminData.mobileNumber,
      permissions: adminData.permissions || defaultPermissions,
      isActive: true,
    });

    await success(`✅ Created admin: ${adminData.email}`);
  } catch (err: any) {
    await error('Error creating admin', err);
    throw err;
  }
};

// ======================
// EXPORT
// ======================

export default {
  seedAdmins,
  clearAdmins,
  reseedAdmins,
  updateAdminPermissions,
  createAdmin,
};

/**
 * USAGE:
 * 
 * Run seeder:
 *   npm run seed:admins
 * 
 * Or import in seed script:
 *   import { seedAdmins } from './seeders/adminSeeder';
 *   await seedAdmins();
 * 
 * 
 * DEFAULT ADMIN ACCOUNTS:
 * 
 * 1. Super Admin:
 *    Email: superadmin@iskonbhopal.com
 *    Password: SuperAdmin@2025
 *    Role: super_admin
 *    Permissions: All
 * 
 * 2. Admin:
 *    Email: admin@iskonbhopal.com
 *    Password: Admin@2025
 *    Role: admin
 *    Permissions: Most (except manage admins, settings)
 * 
 * 3. Sub Admin:
 *    Email: subadmin@iskonbhopal.com
 *    Password: SubAdmin@2025
 *    Role: sub_admin
 *    Permissions: Limited (scan coupons, view darshan)
 * 
 * 
 * ⚠️  SECURITY WARNING:
 * 
 * These are default credentials for initial setup only.
 * ALWAYS change these passwords after first login!
 * 
 * Never commit real passwords to version control.
 * Use environment variables for production credentials.
 * 
 * 
 * PERMISSIONS:
 * 
 * Super Admin:
 * - All permissions enabled
 * - Can manage other admins
 * - Can change system settings
 * 
 * Admin:
 * - Cannot manage admins
 * - Cannot change settings
 * - Can do most other operations
 * 
 * Sub Admin:
 * - Can only scan coupons
 * - Can view darshan
 * - Very limited access
 */