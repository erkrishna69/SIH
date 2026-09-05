require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const AdminUser = require('../models/adminUser.model');
const { generateMfaSecret, generateRecoveryCodes } = require('../services/mfa.service');

async function seedAdmin() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/nirikshan_db';
    console.log('Connecting to database...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    const adminId = 'ADMIN-2026-001';
    const email = 'director.nirikshan@gov.in';
    const rawPassword = process.env.INITIAL_ADMIN_PASSWORD || 'Admin@Nirikshan2026!';

    // Hash password with bcrypt cost 12
    const passwordHash = await bcrypt.hash(rawPassword, 12);

    // Generate Initial Encrypted MFA Secret
    const mfaData = await generateMfaSecret(email);
    const { plainCodes, hashedCodes } = generateRecoveryCodes();

    let admin = await AdminUser.findOne({ adminId });
    if (!admin) {
      admin = await AdminUser.create({
        adminId,
        name: 'Director General Sharma',
        email,
        passwordHash,
        mfaEnabled: true,
        mfaSecretEncrypted: mfaData.encrypted.ciphertext,
        mfaSecretIV: mfaData.encrypted.iv,
        mfaSecretTag: mfaData.encrypted.authTag,
        recoveryCodes: hashedCodes,
        roles: ['SUPER_ADMIN', 'DEPARTMENT_ADMIN'],
        permissions: [
          'facility:create',
          'facility:update',
          'facility:delete',
          'inspection:assign',
          'inspection:cancel',
          'inspection:view',
          'admin:manage',
          'reports:view',
          'reports:export',
          'audit:view',
        ],
        status: 'ACTIVE',
      });
      console.log('Created dedicated AdminUser: ADMIN-2026-001');
    } else {
      admin.passwordHash = passwordHash;
      admin.mfaEnabled = true;
      admin.mfaSecretEncrypted = mfaData.encrypted.ciphertext;
      admin.mfaSecretIV = mfaData.encrypted.iv;
      admin.mfaSecretTag = mfaData.encrypted.authTag;
      admin.recoveryCodes = hashedCodes;
      admin.status = 'ACTIVE';
      admin.failedLoginAttempts = 0;
      admin.lockedUntil = null;
      await admin.save();
      console.log('Updated existing AdminUser: ADMIN-2026-001 with bank-grade credentials.');
    }

    console.log('\n======================================================');
    console.log('BANK-GRADE ADMIN CREDENTIALS INITIALIZED:');
    console.log(`  Admin Staff ID  : ${adminId}`);
    console.log(`  Email           : ${email}`);
    console.log(`  Password        : ${rawPassword}`);
    console.log(`  MFA Secret (B32): ${mfaData.secretBase32}`);
    console.log(`  MFA OTPAuth URI : ${mfaData.otpauthUrl}`);
    console.log(`  Recovery Code 1 : ${plainCodes[0]}`);
    console.log(`  Recovery Code 2 : ${plainCodes[1]}`);
    console.log(`  Total Recovery  : ${plainCodes.length} single-use hashed codes saved`);
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admin:', err);
    process.exit(1);
  }
}

seedAdmin();
