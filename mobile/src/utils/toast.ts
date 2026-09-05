import { ToastAndroid, Platform } from 'react-native';

/**
 * Lightweight, non-blocking native toast notification.
 * Uses native Android Toast so operations proceed without intrusive popups.
 */
export const showToast = (message: string, isLong = false) => {
  if (Platform.OS === 'android') {
    ToastAndroid.showWithGravity(
      message,
      isLong ? ToastAndroid.LONG : ToastAndroid.SHORT,
      ToastAndroid.BOTTOM
    );
  } else {
    console.log(`[TOAST] ${message}`);
  }
};
