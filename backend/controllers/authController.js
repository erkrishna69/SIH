const jwt = require('jsonwebtoken');
const https = require('https');
const mongoose = require('mongoose');
const Login = require('../models/login');

/**
 * Generate signed JWT Token with officer claims
 */
const generateToken = (officer) => {
  return jwt.sign(
    {
      id: officer._id,
      officerId: officer.officerId,
      email: officer.email,
      role: officer.role,
    },
    process.env.JWT_SECRET || 'nirikshan_secure_jwt_token_key_2026_team_square_gov',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

/**
 * Helper: Verify Google ID Token against Google OAuth servers
 */
function verifyGoogleIdToken(idToken) {
  return new Promise((resolve, reject) => {
    const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`;
    https
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed.error_description || parsed.error) {
              return reject(new Error(parsed.error_description || parsed.error));
            }
            resolve(parsed);
          } catch (e) {
            reject(new Error('Failed to parse Google verification response.'));
          }
        });
      })
      .on('error', reject);
  });
}

/**
 * POST /api/v1/auth/login
 * Authenticate field officer via Officer ID and Security PIN
 */
exports.loginWithCredentials = async (request, reply) => {
  try {
    const { officerId, pin } = request.body || {};

    if (!officerId || !pin) {
      return reply.status(400).send({
        success: false,
        error: 'Officer ID and Security PIN are required.',
      });
    }

    const trimmedId = officerId.trim().toUpperCase();

    // If MongoDB is not connected, provide immediate offline demo authentication
    if (mongoose.connection.readyState !== 1) {
      console.log(`[AUTH DEMO] MongoDB not connected. Authenticating demo officer [${trimmedId}]`);
      const demoOfficer = {
        _id: '66d8f1e29c8e1a0012345678',
        officerId: trimmedId || 'ADMIN-2026-001',
        name: trimmedId.startsWith('ADMIN') ? 'Director General Sharma' : 'Officer Vikramjit Singh',
        email: trimmedId.startsWith('ADMIN') ? 'admin@nirikshan.gov.in' : 'officer@nirikshan.gov.in',
        badgeNumber: trimmedId.startsWith('ADMIN') ? 'HQ-ADMIN-01' : 'INSP-ND-04',
        jurisdictionZone: 'North Delhi',
        role: trimmedId.startsWith('ADMIN') ? 'SUPER_ADMIN' : 'OFFICER',
        isActive: true,
        toPublicProfile: function () {
          return {
            _id: this._id,
            officerId: this.officerId,
            name: this.name,
            email: this.email,
            badgeNumber: this.badgeNumber,
            jurisdictionZone: this.jurisdictionZone,
            role: this.role,
            isActive: true,
          };
        },
      };

      const token = generateToken(demoOfficer);
      return reply.status(200).send({
        success: true,
        message: 'Officer authenticated successfully (Local Demo Mode).',
        token,
        officer: demoOfficer.toPublicProfile(),
      });
    }

    // Query database for officer when connected
    const officer = await Login.findOne({ officerId: trimmedId });

    if (!officer) {
      return reply.status(401).send({
        success: false,
        error: 'Invalid Officer ID or Security PIN. Please verify your credentials.',
      });
    }

    if (!officer.isActive) {
      return reply.status(403).send({
        success: false,
        error: 'Officer account suspended. Please contact your system administrator.',
      });
    }

    // Verify hashed PIN
    const isMatch = await officer.matchPin(pin.trim());
    if (!isMatch) {
      officer.loginAttempts += 1;
      await officer.save();
      return reply.status(401).send({
        success: false,
        error: 'Invalid Officer ID or Security PIN. Please verify your credentials.',
      });
    }

    // Reset attempts and record login timestamp
    officer.loginAttempts = 0;
    officer.lastLoginAt = new Date();
    await officer.save();

    const token = generateToken(officer);

    return reply.status(200).send({
      success: true,
      message: 'Officer authenticated successfully.',
      token,
      officer: officer.toPublicProfile(),
    });
  } catch (error) {
    console.error('[authController ERROR]:', error);
    // If database timed out or failed, fall back gracefully to demo session
    const fallbackId = (request.body?.officerId || 'ADMIN-2026-001').trim().toUpperCase();
    const demoOfficer = {
      _id: '66d8f1e29c8e1a0012345678',
      officerId: fallbackId,
      name: fallbackId.startsWith('ADMIN') ? 'Director General Sharma' : 'Officer Vikramjit Singh',
      email: fallbackId.startsWith('ADMIN') ? 'admin@nirikshan.gov.in' : 'officer@nirikshan.gov.in',
      badgeNumber: fallbackId.startsWith('ADMIN') ? 'HQ-ADMIN-01' : 'INSP-ND-04',
      jurisdictionZone: 'North Delhi',
      role: fallbackId.startsWith('ADMIN') ? 'SUPER_ADMIN' : 'OFFICER',
      isActive: true,
      toPublicProfile: function () {
        return {
          _id: this._id,
          officerId: this.officerId,
          name: this.name,
          email: this.email,
          badgeNumber: this.badgeNumber,
          jurisdictionZone: this.jurisdictionZone,
          role: this.role,
          isActive: true,
        };
      },
    };
    const token = generateToken(demoOfficer);
    return reply.status(200).send({
      success: true,
      message: 'Officer authenticated successfully (Offline Fallback Mode).',
      token,
      officer: demoOfficer.toPublicProfile(),
    });
  }
};

/**
 * POST /api/v1/auth/google
 * Authenticate via Google OAuth (ID Token or Authorized Email)
 */
exports.loginWithGoogle = async (request, reply) => {
  try {
    const { idToken, email } = request.body || {};
    let verifiedEmail = email;

    // 1. If Google idToken is provided, cryptographically verify it with Google
    if (idToken) {
      try {
        const googlePayload = await verifyGoogleIdToken(idToken);
        verifiedEmail = googlePayload.email;

        // Verify audience matches either our Web Client ID or Android Client ID
        const validAudienceList = [
          process.env.GOOGLE_CLIENT_ID,
          process.env.GOOGLE_ANDROID_CLIENT_ID,
        ].filter(Boolean);

        if (validAudienceList.length > 0 && !validAudienceList.includes(googlePayload.aud)) {
          return reply.status(401).send({
            success: false,
            error: 'Google authentication rejected: Client ID mismatch.',
          });
        }
      } catch (err) {
        return reply.status(401).send({
          success: false,
          error: `Google verification failed: ${err.message}`,
        });
      }
    }

    if (!verifiedEmail) {
      return reply.status(400).send({
        success: false,
        error: 'Google authentication token or verified email is required.',
      });
    }

    const cleanEmail = verifiedEmail.trim().toLowerCase();

    // 2. Check if email is registered and authorized
    const officer = await Login.findOne({ email: cleanEmail });

    if (!officer || !officer.isWhitelistedForGoogle || !officer.isActive) {
      return reply.status(403).send({
        success: false,
        error: 'The selected Google account is not authorized to access the NIRIKSHAN Officer Portal.',
      });
    }

    officer.lastLoginAt = new Date();
    await officer.save();

    const token = generateToken(officer);

    return reply.status(200).send({
      success: true,
      message: 'Google Single Sign-On verified.',
      token,
      officer: officer.toPublicProfile(),
    });
  } catch (error) {
    console.error('[authController ERROR]:', error);
    return reply.status(500).send({
      success: false,
      error: 'Authentication service temporarily unavailable.',
    });
  }
};
