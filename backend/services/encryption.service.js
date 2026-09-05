const crypto = require('crypto');

/**
 * NIRIKSHAN - Authenticated Encryption Service (AES-256-GCM)
 * File: backend/services/encryption.service.js
 * Provides bank-level authenticated symmetric encryption for sensitive fields
 * such as MFA secrets, recovery codes, and government identity tokens.
 */

// Derive a 32-byte cryptographic key from environment variable
function getEncryptionKey() {
  const secret = process.env.ADMIN_ENCRYPTION_KEY || 'nirikshan_secure_aes256_admin_key_2026_team_square';
  return crypto.createHash('sha256').update(secret).digest();
}

/**
 * Encrypt plain text using AES-256-GCM with a unique 16-byte IV
 * @param {string} plaintext 
 * @returns {{ ciphertext: string, iv: string, authTag: string }}
 */
function encrypt(plaintext) {
  if (!plaintext) return null;
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return {
    ciphertext: encrypted,
    iv: iv.toString('hex'),
    authTag: authTag,
  };
}

/**
 * Decrypt ciphertext and verify GCM authentication tag
 * @param {string} ciphertext Hex encoded ciphertext
 * @param {string} iv Hex encoded 16-byte IV
 * @param {string} authTag Hex encoded 16-byte GCM authentication tag
 * @returns {string} Plaintext
 */
function decrypt(ciphertext, iv, authTag) {
  if (!ciphertext || !iv || !authTag) return null;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'hex'));
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));

  let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

module.exports = {
  encrypt,
  decrypt,
};
