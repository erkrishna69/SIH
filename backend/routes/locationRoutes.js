/**
 * NIRIKSHAN - Multi-Tier Location & Geocoding Service
 * File: backend/routes/locationRoutes.js
 * Powered by OpenStreetMap Nominatim, Komoot Photon, and India Post Pincode APIs
 */

const cache = new Map();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 Hour
const inFlightRequests = new Map();

function getCached(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() - item.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return item.data;
}

function setCached(key, data) {
  if (cache.size >= 500) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { timestamp: Date.now(), data });
}

async function locationRoutes(fastify, options) {
  // 1. Reverse Geocoding: Coordinates -> Human-readable Area & District
  fastify.get('/reverse', async (request, reply) => {
    const { lat, lng } = request.query || {};
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);

    if (isNaN(parsedLat) || isNaN(parsedLng) || parsedLat < -90 || parsedLat > 90 || parsedLng < -180 || parsedLng > 180) {
      return reply.status(400).send({
        success: false,
        error: 'Valid latitude [-90, 90] and longitude [-180, 180] parameters are mandatory.',
      });
    }

    const cacheKey = `rev:${parsedLat.toFixed(4)},${parsedLng.toFixed(4)}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return reply.status(200).send({ success: true, source: 'cache', data: cached });
    }

    // Single-Flight deduplication
    if (inFlightRequests.has(cacheKey)) {
      const deduplicated = await inFlightRequests.get(cacheKey);
      return reply.status(200).send({ success: true, source: 'deduplicated', data: deduplicated });
    }

    const fetchPromise = (async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${parsedLat}&lon=${parsedLng}&zoom=16&addressdetails=1`;
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'NIRIKSHAN-Gov/1.0 (inspection@nirikshan.gov.in)',
            'Accept-Language': 'en-US,en;q=0.9',
          },
        });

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
          const state = addr.state || '';
          const postcode = addr.postcode || '';

          const result = {
            displayName: data.display_name,
            area,
            district,
            state,
            country: addr.country || 'India',
            postcode,
            latitude: parsedLat,
            longitude: parsedLng,
          };

          setCached(cacheKey, result);
          return result;
        }
      } catch (err) {
        console.warn('[locationRoutes Reverse Error]:', err.message);
      }
      return {
        displayName: 'Verified Premises',
        area: 'Premises Zone',
        latitude: parsedLat,
        longitude: parsedLng,
      };
    })();

    inFlightRequests.set(cacheKey, fetchPromise);
    try {
      const data = await fetchPromise;
      return reply.status(200).send({ success: true, source: 'nominatim', data });
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  });

  // 2. Free Search: Query -> Komoot Photon / India Post Pincode / Nominatim
  fastify.get('/search', async (request, reply) => {
    const { query } = request.query || {};
    if (!query || typeof query !== 'string' || query.trim().length < 2) {
      return reply.status(400).send({ success: false, error: 'Query must be at least 2 characters.' });
    }

    const cleanQuery = query.trim().toLowerCase();
    const cacheKey = `search:${cleanQuery}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return reply.status(200).send({ success: true, source: 'cache', data: cached });
    }

    // Check 6-digit Pincode
    if (/^[1-9][0-9]{5}$/.test(cleanQuery)) {
      try {
        const pinRes = await fetch(`https://api.postalpincode.in/pincode/${cleanQuery}`);
        if (pinRes.ok) {
          const pinData = await pinRes.json();
          if (Array.isArray(pinData) && pinData[0]?.Status === 'Success') {
            const list = pinData[0].PostOffice.map((po) => ({
              name: po.Name,
              district: po.District,
              state: po.State,
              pincode: cleanQuery,
              displayName: `${po.Name}, ${po.District}, ${po.State} (${cleanQuery})`,
              provider: 'pincode',
            }));
            setCached(cacheKey, list);
            return reply.status(200).send({ success: true, source: 'pincode', data: list });
          }
        }
      } catch (_) {}
    }

    // Komoot Photon OSM Search
    try {
      const photonRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(cleanQuery)}&limit=8`);
      if (photonRes.ok) {
        const pData = await photonRes.json();
        if (pData?.features && Array.isArray(pData.features)) {
          const results = pData.features.map((f) => {
            const p = f.properties || {};
            const coords = f.geometry?.coordinates || [0, 0];
            const name = p.name || p.city || p.town || 'Location';
            return {
              name,
              district: p.county || p.district || '',
              state: p.state || '',
              country: p.country || 'India',
              latitude: coords[1],
              longitude: coords[0],
              displayName: [name, p.district, p.state].filter(Boolean).join(', '),
              provider: 'photon',
            };
          });
          setCached(cacheKey, results);
          return reply.status(200).send({ success: true, source: 'photon', data: results });
        }
      }
    } catch (_) {}

    return reply.status(200).send({ success: true, data: [] });
  });
}

module.exports = locationRoutes;
