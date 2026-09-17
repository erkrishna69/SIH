import { AuthResult, LoginCredentials } from '../types/auth.types';
import { apiFetch } from './api.client';
import { setAuthToken } from '../config/api.config';

/**
 * Authenticate field officer via live Backend API (MongoDB Atlas)
 * POST /api/v1/auth/login
 */
export async function loginWithCredentials(credentials: LoginCredentials): Promise<AuthResult> {
  const trimmedId = credentials.officerId.trim().toUpperCase();
  const trimmedPin = credentials.pin.trim();

  if (!trimmedId) {
    return { success: false, error: 'Officer Staff ID is required.' };
  }

  if (!trimmedPin) {
    return { success: false, error: 'Security PIN is required.' };
  }

  try {
    const res = await apiFetch<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ officerId: trimmedId, pin: trimmedPin }),
    });

    if (res.success && res.token && res.officer) {
      await setAuthToken(res.token);
      return {
        success: true,
        officer: res.officer,
        token: res.token,
      };
    }

    return {
      success: false,
      error: res.error || 'Authentication failed. Please verify credentials.',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Connection error during authentication.',
    };
  }
}

/**
 * Authenticate field officer via live Backend API (Whitelisted Google Account)
 * POST /api/v1/auth/google
 */
export async function loginWithGoogle(emailToVerify?: string, idToken?: string): Promise<AuthResult> {
  try {
    const res = await apiFetch<any>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({
        email: emailToVerify,
        idToken,
      }),
    });

    if (res.success && res.token && res.officer) {
      await setAuthToken(res.token);
      return {
        success: true,
        officer: res.officer,
        token: res.token,
      };
    }

    return {
      success: false,
      error: res.error || 'Google account not authorized in the officer roster.',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error during Google authentication.',
    };
  }
}
