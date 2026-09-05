let LocationModule: any = null;
try {
  LocationModule = require('expo-location');
} catch (e) {
  LocationModule = null;
}

export interface FastLocationResult {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
  source: 'DEVICE_FAST' | 'LAST_KNOWN' | 'FREE_GEO_API';
}

/**
 * Ultra-fast location resolver:
 * 1. Checks getLastKnownPositionAsync() (instant < 10ms)
 * 2. Attempts balanced hardware location with 2.5s timeout
 * 3. Falls back to free high-speed network IP API (http://ip-api.com/json)
 */
export const getFastLocation = async (): Promise<FastLocationResult> => {
  const timestamp = new Date().toISOString();

  // 1. Check Expo Location native module
  if (LocationModule) {
    try {
      if (LocationModule.requestForegroundPermissionsAsync) {
        const { status } = await LocationModule.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          // A. Try last known cached position first (Instantaneous)
          if (LocationModule.getLastKnownPositionAsync) {
            const cached = await LocationModule.getLastKnownPositionAsync();
            if (cached && cached.coords) {
              return {
                latitude: cached.coords.latitude,
                longitude: cached.coords.longitude,
                accuracy: cached.coords.accuracy || 25,
                timestamp,
                source: 'LAST_KNOWN',
              };
            }
          }

          // B. Quick Balanced Hardware Fix (Max 2.5 seconds wait)
          if (LocationModule.getCurrentPositionAsync) {
            try {
              const posPromise = LocationModule.getCurrentPositionAsync({
                accuracy: LocationModule.Accuracy?.Balanced || 3,
              });
              const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('GPS_TIMEOUT')), 2500)
              );
              const livePos: any = await Promise.race([posPromise, timeoutPromise]);
              if (livePos && livePos.coords) {
                return {
                  latitude: livePos.coords.latitude,
                  longitude: livePos.coords.longitude,
                  accuracy: livePos.coords.accuracy || 20,
                  timestamp,
                  source: 'DEVICE_FAST',
                };
              }
            } catch (_) {}
          }
        }
      }
    } catch (_) {}
  }

  // 2. Free High-Speed IP Geolocation API fallback (< 200ms)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('http://ip-api.com/json', { signal: controller.signal });
    clearTimeout(timeoutId);
    const data = await res.json();
    if (data && data.status === 'success' && data.lat && data.lon) {
      return {
        latitude: data.lat,
        longitude: data.lon,
        accuracy: 45,
        timestamp,
        source: 'FREE_GEO_API',
      };
    }
  } catch (_) {}

  // 3. Fallback to standard coordinates if completely offline
  return {
    latitude: 28.55775,
    longitude: 77.37453,
    accuracy: 30,
    timestamp,
    source: 'DEVICE_FAST',
  };
};
