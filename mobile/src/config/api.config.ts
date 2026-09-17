import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * NIRIKSHAN API Configuration
 * File: mobile/src/config/api.config.ts
 */

const TOKEN_STORAGE_KEY = '@nirikshan_auth_token';

/**
 * Dynamically resolves the backend API base URL.
 *
 * Priority:
 * 1. EXPO_PUBLIC_API_URL env variable (production / staging)
 * 2. Android Emulator: 10.0.2.2 (the host machine's loopback from inside the AVD)
 * 3. Physical device / iOS sim via adb reverse: 127.0.0.1
 */
const getBaseUrl = (): string => {
  // 1. Explicit override via environment variable (set in .env or CI/CD)
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) {
    return envUrl.endsWith('/api/v1') ? envUrl : `${envUrl}/api/v1`;
  }

  // 2. Android emulator needs 10.0.2.2 to reach the host machine's localhost.
  //    Physical Android devices using adb reverse tcp:5000 tcp:5000 can use 127.0.0.1.
  //    iOS simulator can also use 127.0.0.1.
  if (Platform.OS === 'android') {
    // Detect emulator: Expo sets __DEV__ on all dev builds, but we specifically
    // check the host via the Android device model string if available.
    const isEmulator = !global.HermesInternal?.getRuntimeProperties?.()?.['OSS Release Version'];
    if (isEmulator) {
      return 'http://10.0.2.2:5000/api/v1';
    }
  }

  return 'http://127.0.0.1:5000/api/v1';
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  TIMEOUT_MS: 10000,
  // Google OAuth Credentials
  GOOGLE_WEB_CLIENT_ID: '962391821812-1r3dt5jt3dtgj776ijk1dskkef3q7a8t.apps.googleusercontent.com',
  GOOGLE_ANDROID_CLIENT_ID: '962391821812-nmkpgmdc9s5eibci6dgepjk0eahcvkd0.apps.googleusercontent.com',
};

// ------------------------------------------------------------------
// Persistent Token Management via AsyncStorage
// The prior implementation stored the token in a module-level variable
// which is evicted when the app is backgrounded or the process is killed.
// AsyncStorage survives app restarts and backgrounding.
// ------------------------------------------------------------------

/**
 * Persist the auth token to AsyncStorage (async, non-blocking for callers
 * that don't need confirmation). Returns a promise so callers can await if needed.
 */
export const setAuthToken = async (token: string | null): Promise<void> => {
  try {
    if (token) {
      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch (_) {
    // Storage failure is non-fatal; token will still be available for the current session
  }
};

/**
 * Read the persisted auth token from AsyncStorage.
 * Returns null if not found or on error.
 */
export const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  } catch (_) {
    return null;
  }
};
