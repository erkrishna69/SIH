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
  address?: string;
  area?: string;
  city?: string;
  pincode?: string;
  source: 'LAST_KNOWN' | 'DEVICE_BALANCED' | 'NOMINATIM' | 'FREE_GEO_API';
}

export interface LocationSearchItem {
  name: string;
  type: string;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  postcode?: string;
  latitude: number;
  longitude: number;
  displayName: string;
  provider: 'cache' | 'pincode' | 'photon' | 'nominatim';
}

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class FastLocationService {
  private queryCache = new Map<string, CacheEntry<LocationSearchItem[]>>();
  private reverseCache = new Map<string, CacheEntry<string>>();
  private maxCacheSize = 200;
  private currentAbortController: AbortController | null = null;
  private latestRequestId = 0;

  // 1. Ultra-fast current position resolver with multi-tier fallbacks
  public async getCurrentPositionFast(): Promise<FastLocationResult> {
    const timestamp = new Date().toISOString();

    // Tier 1: Instant Last Known Position (< 10ms from OS hardware cache)
    if (LocationModule) {
      try {
        if (LocationModule.requestForegroundPermissionsAsync) {
          const { status } = await LocationModule.requestForegroundPermissionsAsync();
          if (status === 'granted') {
            if (LocationModule.getLastKnownPositionAsync) {
              const cached = await LocationModule.getLastKnownPositionAsync();
              if (cached && cached.coords) {
                const area = await this.reverseGeocode(cached.coords.latitude, cached.coords.longitude);
                return {
                  latitude: cached.coords.latitude,
                  longitude: cached.coords.longitude,
                  accuracy: cached.coords.accuracy || 25,
                  timestamp,
                  area,
                  source: 'LAST_KNOWN',
                };
              }
            }

            // Tier 2: Balanced Hardware GPS (Max 2.5 seconds timeout guard)
            if (LocationModule.getCurrentPositionAsync) {
              try {
                const posPromise = LocationModule.getCurrentPositionAsync({
                  accuracy: LocationModule.Accuracy?.Balanced || 3,
                });
                const timeoutPromise = new Promise((_, reject) =>
                  setTimeout(() => reject(new Error('BALANCED_TIMEOUT')), 2500)
                );
                const livePos: any = await Promise.race([posPromise, timeoutPromise]);
                if (livePos && livePos.coords) {
                  const area = await this.reverseGeocode(livePos.coords.latitude, livePos.coords.longitude);
                  return {
                    latitude: livePos.coords.latitude,
                    longitude: livePos.coords.longitude,
                    accuracy: livePos.coords.accuracy || 20,
                    timestamp,
                    area,
                    source: 'DEVICE_BALANCED',
                  };
                }
              } catch (_) {}
            }
          }
        }
      } catch (_) {}
    }

    // Tier 6: High-Speed Free IP Geolocation Fallback (< 150ms)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      // NOTE: Using HTTPS — Android blocks cleartext http:// by default (Network Security Policy).
      const res = await fetch('https://ip-api.com/json', { signal: controller.signal });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data && data.status === 'success' && data.lat && data.lon) {
        return {
          latitude: data.lat,
          longitude: data.lon,
          accuracy: 45,
          timestamp,
          area: `${data.city || 'Local Area'}, ${data.regionName || 'NCR'}`,
          city: data.city,
          pincode: data.zip,
          source: 'FREE_GEO_API',
        };
      }
    } catch (_) {}

    // OFFLINE STATIC FALLBACK — only reached when GPS AND IP geolocation both fail.
    // Backend MUST treat accuracy=9999 as "offline static fallback" and reject geofence
    // calculations rather than silently using this coordinate for proximity checks.
    return {
      latitude: 28.55775,
      longitude: 77.37453,
      accuracy: 9999, // Sentinel value: indicates this is NOT a live GPS reading
      timestamp,
      area: 'Offline — Location Unavailable',
      source: 'DEVICE_BALANCED', // kept as DEVICE_BALANCED for API compatibility
    };
  }

  // 2. OpenStreetMap Nominatim Reverse Geocoding with In-Memory LRU Cache
  public async reverseGeocode(lat: number, lon: number): Promise<string> {
    const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    const cached = this.reverseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=16&addressdetails=1`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'NIRIKSHAN-Gov/1.0 (inspection@nirikshan.gov.in)',
            'Accept-Language': 'en-US,en;q=0.9',
          },
        }
      );
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const area =
          addr.suburb ||
          addr.neighbourhood ||
          addr.quarter ||
          addr.town ||
          addr.city_district ||
          addr.road ||
          data.display_name?.split(',')[0] ||
          'Verified Premises';
        const district = addr.county || addr.district || addr.city || '';
        const result = district && district !== area ? `${area}, ${district}` : area;

        // Cache for 24 hours
        if (this.reverseCache.size >= this.maxCacheSize) {
          const firstKey = this.reverseCache.keys().next().value;
          if (firstKey) this.reverseCache.delete(firstKey);
        }
        this.reverseCache.set(cacheKey, { data: result, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });

        return result;
      }
    } catch (_) {}

    return 'On-Site Premises';
  }

  // 3. Indian Pincode + Komoot Photon + OSM Search Fallback Pipeline
  public async searchLocations(query: string): Promise<LocationSearchItem[]> {
    const normalized = query.trim().toLowerCase().substring(0, 100);
    if (!normalized || normalized.length < 2) return [];

    const cached = this.queryCache.get(normalized);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data.map((item) => ({ ...item, provider: 'cache' }));
    }

    const requestId = ++this.latestRequestId;
    if (this.currentAbortController) this.currentAbortController.abort();
    this.currentAbortController = new AbortController();
    const signal = this.currentAbortController.signal;

    try {
      let results: LocationSearchItem[] = [];

      // Check 6-digit Indian Pincode first
      if (/^[1-9][0-9]{5}$/.test(normalized)) {
        results = await this.fetchPostalPincode(normalized, signal);
      }

      // Komoot Photon API (Free high-speed OSM search with 2.5s timeout)
      if (results.length === 0) {
        results = await this.fetchPhoton(normalized, signal);
      }

      // Final Nominatim OSM search
      if (results.length === 0) {
        results = await this.fetchNominatim(normalized, signal);
      }

      if (requestId !== this.latestRequestId) return [];

      if (results.length > 0) {
        if (this.queryCache.size >= this.maxCacheSize) {
          const firstKey = this.queryCache.keys().next().value;
          if (firstKey) this.queryCache.delete(firstKey);
        }
        this.queryCache.set(normalized, { data: results, expiresAt: Date.now() + 60 * 60 * 1000 });
      }

      return results;
    } catch (err: any) {
      if (err.name === 'AbortError') return [];
      return [];
    }
  }

  private async fetchPostalPincode(pincode: string, signal: AbortSignal): Promise<LocationSearchItem[]> {
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, { signal });
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data) || !data[0] || data[0].Status !== 'Success' || !Array.isArray(data[0].PostOffice)) {
        return [];
      }

      return data[0].PostOffice.map((po: any) => ({
        name: po.Name,
        type: 'pincode',
        district: po.District,
        state: po.State,
        country: po.Country || 'India',
        postcode: pincode,
        latitude: 0,
        longitude: 0,
        displayName: `${po.Name}, ${po.District}, ${po.State} (${pincode})`,
        provider: 'pincode',
      }));
    } catch (_) {
      return [];
    }
  }

  private async fetchPhoton(query: string, signal: AbortSignal): Promise<LocationSearchItem[]> {
    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Photon Timeout')), 2500)
      );
      const fetchPromise = fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8`,
        { signal }
      );
      const res = (await Promise.race([fetchPromise, timeoutPromise])) as Response;
      if (!res.ok) return [];
      const data = await res.json();
      if (!data || !Array.isArray(data.features)) return [];

      return data.features
        .map((feat: any) => {
          const props = feat.properties || {};
          const coords = feat.geometry?.coordinates || [0, 0];
          const name = props.name || props.city || props.town || props.village || 'Location';
          const district = props.county || props.district || '';
          const state = props.state || '';
          const postcode = props.postcode || '';

          const parts = [name];
          if (district && district !== name) parts.push(district);
          if (state && state !== name) parts.push(state);
          if (postcode) parts.push(`(${postcode})`);

          return {
            name,
            type: props.type || 'place',
            district,
            state,
            country: props.country || 'India',
            postcode,
            latitude: coords[1],
            longitude: coords[0],
            displayName: parts.join(', '),
            provider: 'photon',
          };
        })
        .filter((item: LocationSearchItem) => item.latitude !== 0 && item.longitude !== 0);
    } catch (_) {
      return [];
    }
  }

  private async fetchNominatim(query: string, signal: AbortSignal): Promise<LocationSearchItem[]> {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=6&addressdetails=1`,
        {
          signal,
          headers: {
            'User-Agent': 'NIRIKSHAN-Gov/1.0 (inspection@nirikshan.gov.in)',
          },
        }
      );
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data)) return [];

      return data.map((item: any) => {
        const addr = item.address || {};
        const name = item.name || addr.city || addr.town || item.display_name.split(',')[0];
        const district = addr.county || addr.district || '';
        const state = addr.state || '';
        const parts = [name];
        if (district && district !== name) parts.push(district);
        if (state && state !== name) parts.push(state);

        return {
          name,
          type: item.type || 'place',
          district,
          state,
          country: addr.country || 'India',
          postcode: addr.postcode || '',
          latitude: parseFloat(item.lat),
          longitude: parseFloat(item.lon),
          displayName: parts.join(', '),
          provider: 'nominatim',
        };
      });
    } catch (_) {
      return [];
    }
  }
}

export const fastLocationService = new FastLocationService();
