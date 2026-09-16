import React, { useState, useEffect, useRef } from 'react';
import { X, Search, LocateFixed, MapPin, Check, Compass, Loader2 } from 'lucide-react';
import L from 'leaflet';

interface LocationPickerModalProps {
  isOpen: boolean;
  initialLat?: number;
  initialLng?: number;
  radiusMeters?: number;
  onClose: () => void;
  onSelectLocation: (lat: number, lng: number, address?: string) => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  initialLat = 28.5566,
  initialLng = 77.251,
  radiusMeters = 150,
  onClose,
  onSelectLocation,
}) => {
  const [currentLat, setCurrentLat] = useState<number>(initialLat);
  const [currentLng, setCurrentLng] = useState<number>(initialLng);
  const [resolvedAddress, setResolvedAddress] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);

  // Initialize or reset coordinates when modal opens
  useEffect(() => {
    if (isOpen) {
      const lat = !isNaN(initialLat) && initialLat !== 0 ? initialLat : 28.5566;
      const lng = !isNaN(initialLng) && initialLng !== 0 ? initialLng : 77.251;
      setCurrentLat(lat);
      setCurrentLng(lng);
      setSearchQuery('');
      setSearchResults([]);
      reverseGeocode(lat, lng);
    }
  }, [isOpen, initialLat, initialLng]);

  // Reverse geocode via Nominatim to get human-readable address
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        {
          headers: { 'Accept-Language': 'en' },
        }
      );
      const data = await res.json();
      if (data && data.display_name) {
        setResolvedAddress(data.display_name);
      }
    } catch (_) {
      // Fallback silently
    }
  };

  // Search places via Nominatim
  const handleSearchPlaces = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=json&addressdetails=1&limit=5&countrycodes=in`,
        {
          headers: { 'Accept-Language': 'en' },
        }
      );
      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []);
    } catch (_) {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle search select
  const handleSelectSearchResult = (item: any) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    if (!isNaN(lat) && !isNaN(lng)) {
      updateMapPosition(lat, lng);
      setResolvedAddress(item.display_name);
      setSearchResults([]);
      setSearchQuery('');
    }
  };

  // Update map, marker, and 150m geofence circle
  const updateMapPosition = (lat: number, lng: number) => {
    setCurrentLat(lat);
    setCurrentLng(lng);

    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([lat, lng], 17, { duration: 1 });
    }

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }

    if (circleRef.current) {
      circleRef.current.setLatLng([lat, lng]);
      circleRef.current.setRadius(radiusMeters);
    }

    reverseGeocode(lat, lng);
  };

  // Setup Leaflet map instance on modal mount
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    // Fix default Leaflet icon paths
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const customPinIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div style="position: relative; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 14px; height: 14px; background: rgba(59, 130, 246, 0.4); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; width: 32px; height: 32px; background: #2563EB; border: 2.5px solid #FFFFFF; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center;">
            <div style="width: 10px; height: 10px; background: #FFFFFF; border-radius: 50%;"></div>
          </div>
        </div>
      `,
      iconSize: [38, 38],
      iconAnchor: [19, 36],
    });

    const lat = !isNaN(initialLat) && initialLat !== 0 ? initialLat : 28.5566;
    const lng = !isNaN(initialLng) && initialLng !== 0 ? initialLng : 77.251;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 16,
      zoomControl: false,
    });

    // Dark high-contrast basemap tile layer (CartoDB Dark Matter / Positron)
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 19,
      }
    ).addTo(map);

    // Add zoom controls in bottom-right corner
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Draggable Marker (like Rapido / Zomato)
    const marker = L.marker([lat, lng], {
      draggable: true,
      icon: customPinIcon,
    }).addTo(map);

    // 150m Geofence Radius Circle
    const circle = L.circle([lat, lng], {
      radius: radiusMeters,
      color: '#3B82F6',
      fillColor: '#3B82F6',
      fillOpacity: 0.15,
      weight: 2,
      dashArray: '4, 6',
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      setCurrentLat(pos.lat);
      setCurrentLng(pos.lng);
      circle.setLatLng(pos);
      reverseGeocode(pos.lat, pos.lng);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      circle.setLatLng(e.latlng);
      setCurrentLat(e.latlng.lat);
      setCurrentLng(e.latlng.lng);
      reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;

    // Force map resize after modal opens
    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
  }, [isOpen]);

  // Use Device GPS
  const handleUseDeviceLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude } = pos.coords;
        updateMapPosition(latitude, longitude);
      },
      () => {
        setIsLocating(false);
        alert('Could not retrieve current location. Please verify GPS permissions.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleConfirm = () => {
    onSelectLocation(currentLat, currentLng, resolvedAddress);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#111827] border border-slate-700/80 rounded-2xl w-full max-w-4xl h-[88vh] max-h-[780px] overflow-hidden shadow-2xl flex flex-col relative">
        {/* Top Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 bg-[#0E1522] flex items-center justify-between z-20">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Select Facility Location on Map
              </h3>
              <p className="text-2xs text-slate-400 mt-0.5">
                Click anywhere on the map or drag the pin to set precise facility GPS coordinates
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Floating Search Bar (Zomato Style) */}
        <div className="absolute top-16 left-4 right-4 sm:left-6 sm:right-auto sm:w-96 z-30 space-y-1">
          <div className="relative shadow-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleSearchPlaces(e.target.value);
              }}
              placeholder="Search area, landmark, or street..."
              className="w-full bg-[#111827]/95 border border-slate-700/80 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 shadow-lg backdrop-blur-md transition-all"
            />
            {isSearching ? (
              <Loader2 className="w-4 h-4 text-indigo-400 absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin" />
            ) : searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          {/* Search Dropdown Results */}
          {searchResults.length > 0 && (
            <div className="bg-[#111827]/95 border border-slate-700 rounded-xl shadow-2xl overflow-hidden backdrop-blur-md max-h-56 overflow-y-auto divide-y divide-slate-800">
              {searchResults.map((item) => (
                <button
                  key={item.place_id}
                  type="button"
                  onClick={() => handleSelectSearchResult(item)}
                  className="w-full text-left p-2.5 hover:bg-slate-800/80 transition-colors flex items-start space-x-2 text-xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                  <span className="text-slate-200 line-clamp-2 leading-relaxed">
                    {item.display_name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Locate Me Floating Button */}
        <button
          type="button"
          onClick={handleUseDeviceLocation}
          disabled={isLocating}
          className="absolute top-16 right-4 sm:right-6 z-30 px-3 py-2 bg-[#111827]/95 border border-slate-700/90 hover:border-indigo-500 text-xs font-semibold text-slate-200 hover:text-white rounded-xl shadow-xl backdrop-blur-md flex items-center space-x-2 transition-all disabled:opacity-50"
          title="Detect Current GPS Location"
        >
          <LocateFixed className={`w-4 h-4 text-indigo-400 ${isLocating ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isLocating ? 'Locating...' : 'My Location'}</span>
        </button>

        {/* Map View Canvas */}
        <div ref={mapContainerRef} className="flex-1 w-full bg-slate-950 z-10" />

        {/* Bottom Floating Info & Confirmation Card */}
        <div className="p-4 border-t border-slate-800 bg-[#0E1522] z-20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center space-x-3 text-xs">
              <span className="font-semibold text-slate-200">Selected Coordinates:</span>
              <span className="font-mono text-indigo-300 font-bold bg-indigo-950/60 border border-indigo-800/50 px-2 py-0.5 rounded">
                {currentLat.toFixed(6)}, {currentLng.toFixed(6)}
              </span>
              <span className="text-2xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                150m Geofence Active
              </span>
            </div>

            <p className="text-2xs text-slate-400 truncate max-w-xl">
              {resolvedAddress || 'Coordinates pinned on map.'}
            </p>
          </div>

          <div className="flex items-center space-x-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Use This Location</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
