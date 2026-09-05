import { Platform } from 'react-native';

/**
 * NIRIKSHAN API Configuration
 * File: mobile/src/config/api.config.ts
 */

const getBaseUrl = (): string => {
  // Using 127.0.0.1:5000 routed via adb reverse tcp:5000 tcp:5000 for physical phone and local dev
  return 'http://127.0.0.1:5000/api/v1';
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  TIMEOUT_MS: 10000,
  // Google OAuth Credentials
  GOOGLE_WEB_CLIENT_ID: '962391821812-1r3dt5jt3dtgj776ijk1dskkef3q7a8t.apps.googleusercontent.com',
  GOOGLE_ANDROID_CLIENT_ID: '962391821812-nmkpgmdc9s5eibci6dgepjk0eahcvkd0.apps.googleusercontent.com',
};

// In-memory token management
let currentAuthToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  currentAuthToken = token;
};

export const getAuthToken = (): string | null => {
  return currentAuthToken;
};
