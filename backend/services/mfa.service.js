const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const crypto = require('crypto');
const { encrypt, decrypt } = require('./encryption.service');

/**
 * NIRIKSHAN - Multi-Factor Authentication (TOTP) Service
 * File: backend/services/mfa.service.js
 * Implements RFC 6238 TOTP engine with AES-256-GCM encrypted secret persistence.
 */

/**
 * Generate a new TOTP secret and QR code for Google Authenticator / Authy onboarding
 * @param {string} email Admin's official email
 * @returns {Promise<{ secretBase32: string, otpauthUrl: string, qrCodeDataUrl: string, encrypted: object }>}
 */
async function generateMfaSecret(email) {
  const secret = speakeasy.generateSecret({
    length: 20,
    name: `NIRIKSHAN Command Center (${email})`,
    issuer: 'NIRIKSHAN - MoSJE India',
  });

  const qrCodeDataUrl = await qrcode.toDataURL(secret.otpauth_url);
  const encrypted = encrypt(secret.base32);

  return {
    secretBase32: secret.base32,
    otpauthUrl: secret.otpauth_url,
    qrCodeDataUrl,
    encrypted,
  };
}

/**
 * Verify a 6-digit TOTP code against an encrypted secret
 * @param {string} token 6-digit TOTP code entered by user
 * @param {string} ciphertext Encrypted base32 secret
 * @param {string} iv Encryption IV
 * @param {string} authTag GCM Auth tag
 * @returns {boolean}
 */
function verifyTotp(token, ciphertext, iv, authTag) {
  if (!token || !ciphertext) return false;
  try {
    const secretBase32 = decrypt(ciphertext, iv, authTag);
    if (!secretBase32) return false;

    return speakeasy.totp.verify({
      secret: secretBase32,
      encoding: 'base32',
      token: token.toString().trim(),
      window: 1, // Allow 30s clock drift
    });
  } catch (err) {
    console.error('[MFA ERROR] Failed to decrypt or verify TOTP:', err.message);
    return false;
  }
}

/**
 * Generate 8 cryptographically secure single-use recovery backup codes
 * @returns {{ plainCodes: string[], hashedCodes: object[] }}
 */
function generateRecoveryCodes() {
  const plainCodes = [];
  const hashedCodes = [];

  for (let i = 0; i < 8; i++) {
    const raw = crypto.randomBytes(6).toString('hex').toUpperCase();
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
    plainCodes.push(formatted);

    const hash = crypto.createHash('sha256').update(formatted).digest('hex');
    hashedCodes.push({
      codeHash: hash,
      used: false,
      usedAt: null,
    });
  }

  return { plainCodes, hashedCodes };
}

/**
 * Verify and consume a one-time recovery backup code
 * @param {string} inputCode Plain recovery code entered by user
 * @param {Array} recoveryCodesList Stored recovery code hashes on AdminUser
 * @returns {boolean} True if matched and consumed
 */
function verifyRecoveryCode(inputCode, recoveryCodesList = []) {
  if (!inputCode) return false;
  const cleanInput = inputCode.trim().toUpperCase();
  const inputHash = crypto.createHash('sha256').update(cleanInput).digest('hex');

  const match = recoveryCodesList.find(
    (rc) => rc.codeHash === inputHash && !rc.used
  );

  if (match) {
    match.used = true;
    match.usedAt = new Date();
    return true;
  }

  return false;
}

module.exports = {
  generateMfaSecret,
  verifyTotp,
  generateRecoveryCodes,
  verifyRecoveryCode,
};
