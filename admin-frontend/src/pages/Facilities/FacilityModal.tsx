import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Building2,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Plus,
  Check,
  Search,
  LocateFixed,
  Sparkles,
  MapPin,
  Map,
} from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { FacilityCategory } from '../../types/admin.types';
import { LocationPickerModal } from '../../components/map/LocationPickerModal';

interface FacilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface CategoryMeta {
  key: string;
  label: string;
  schemeTag?: string;
  isCustom?: boolean;
}

const DEFAULT_CATEGORIES: CategoryMeta[] = [
  { key: 'DE_ADDICTION', label: 'De-Addiction Center', schemeTag: 'NAPDDR' },
  { key: 'OLD_AGE_HOME', label: 'Old Age Home', schemeTag: 'AVYAY' },
  { key: 'HOSTEL', label: 'SC/ST Residential Hostel', schemeTag: 'PM-AJAY' },
  { key: 'SCHOOL', label: 'Divyangjan Special Centre', schemeTag: 'DDRS' },
  { key: 'COMMERCIAL', label: 'Shelter Home', schemeTag: 'SMILE' },
  { key: 'HOSPITAL', label: 'Hospital / Healthcare', schemeTag: 'HEALTH' },
  { key: 'FOOD_OUTLET', label: 'Food & Nutrition Center', schemeTag: 'POSHAN' },
];

/**
 * Smart GPS Coordinate Parser
 * Handles formats like:
 * - "28.555913627232357, 77.37480111508872"
 * - "28.555913627232357 77.37480111508872"
 * - "(28.5559, 77.3748)" / "[28.5559, 77.3748]"
 */
const parseCoordinatesInput = (val: string): { lat: string; lng: string } | null => {
  if (!val) return null;
  const cleaned = val.replace(/[()[\]"']/g, '').trim();
  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)[,\s;]+(-?\d+(?:\.\d+)?)$/);
  if (match) {
    const lat = match[1];
    const lng = match[2];
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    if (!isNaN(latNum) && !isNaN(lngNum)) {
      return { lat, lng };
    }
  }
  return null;
};

export const FacilityModal: React.FC<FacilityModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [facilityCode, setFacilityCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<FacilityCategory>('DE_ADDICTION');
  const [address, setAddress] = useState<string>('');
  const [jurisdictionZone, setJurisdictionZone] = useState<string>('NORTH_ZONE');
  const [latitude, setLatitude] = useState<string>('28.5566');
  const [longitude, setLongitude] = useState<string>('77.2510');
  const [radiusMeters, setRadiusMeters] = useState<number>(150);

  // Dynamic category state
  const [categoryList, setCategoryList] = useState<CategoryMeta[]>(DEFAULT_CATEGORIES);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCreatingCustom, setIsCreatingCustom] = useState<boolean>(false);
  const [customInput, setCustomInput] = useState<string>('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Smart Coordinate Auto-Split state
  const [autoSplitSuccess, setAutoSplitSuccess] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isMapPickerOpen, setIsMapPickerOpen] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const triggerAutoSplitIndicator = () => {
    setAutoSplitSuccess(true);
    setTimeout(() => setAutoSplitSuccess(false), 3000);
  };

  const handleLatitudeChange = (value: string) => {
    const parsed = parseCoordinatesInput(value);
    if (parsed) {
      setLatitude(parsed.lat);
      setLongitude(parsed.lng);
      triggerAutoSplitIndicator();
    } else {
      setLatitude(value);
    }
  };

  const handleLongitudeChange = (value: string) => {
    const parsed = parseCoordinatesInput(value);
    if (parsed) {
      setLatitude(parsed.lat);
      setLongitude(parsed.lng);
      triggerAutoSplitIndicator();
    } else {
      setLongitude(value);
    }
  };

  const handlePasteCoordinates = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    const parsed = parseCoordinatesInput(pasted);
    if (parsed) {
      e.preventDefault();
      setLatitude(parsed.lat);
      setLongitude(parsed.lng);
      triggerAutoSplitIndicator();
    }
  };

  const handleGetDeviceLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setIsLocating(false);
        triggerAutoSplitIndicator();
      },
      (err) => {
        setIsLocating(false);
        setError(`Unable to retrieve GPS location: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Fetch registered categories from backend on open
  useEffect(() => {
    if (!isOpen) return;
    const loadCategories = async () => {
      try {
        const res = await AdminService.getCategories();
        if (res.success && Array.isArray(res.data)) {
          const existingKeys = new Set(DEFAULT_CATEGORIES.map((c) => c.key));
          const customItems: CategoryMeta[] = [];
          res.data.forEach((catStr: string) => {
            const upperKey = catStr.toUpperCase().trim();
            if (upperKey && !existingKeys.has(upperKey)) {
              existingKeys.add(upperKey);
              customItems.push({
                key: upperKey,
                label: upperKey
                  .split('_')
                  .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
                  .join(' '),
                schemeTag: 'CUSTOM',
                isCustom: true,
              });
            }
          });
          setCategoryList([...DEFAULT_CATEGORIES, ...customItems]);
        }
      } catch {
        // Retain default categories if network fetch fails
      }
    };
    loadCategories();
  }, [isOpen]);

  // Handle outside click for dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        setIsCreatingCustom(false);
        setSearchQuery('');
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  if (!isOpen) return null;

  const handleAddCustomCategory = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;

    const formattedKey = trimmed.toUpperCase().replace(/\s+/g, '_');
    const existing = categoryList.find((c) => c.key === formattedKey);
    if (!existing) {
      const newCategoryMeta: CategoryMeta = {
        key: formattedKey,
        label: trimmed,
        schemeTag: 'CUSTOM',
        isCustom: true,
      };
      setCategoryList((prev) => [...prev, newCategoryMeta]);
    }
    setCategory(formattedKey);
    setCustomInput('');
    setIsCreatingCustom(false);
    setIsDropdownOpen(false);
    setSearchQuery('');
  };

  const activeCategoryMeta =
    categoryList.find((c) => c.key === category) || {
      key: category,
      label: category,
      schemeTag: 'CUSTOM',
    };

  const filteredCategories = categoryList.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.key.toLowerCase().includes(q) ||
      (item.schemeTag && item.schemeTag.toLowerCase().includes(q))
    );
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      setError('Please provide valid decimal coordinates for latitude and longitude.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await AdminService.createFacility({
        facilityCode: facilityCode.trim().toUpperCase(),
        name: name.trim(),
        category,
        address: address.trim(),
        jurisdictionZone: jurisdictionZone.trim(),
        coordinates: [lng, lat],
        radiusMeters,
      });

      if (res.success) {
        setSuccessMsg('Facility registered and cryptographic QR token generated!');
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1200);
      } else {
        setError(res.error || 'Failed to register facility.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-wide">
              Register New Facility
            </h3>
            <p className="text-xs text-slate-400">
              Enroll premises into the master registry with 150m GPS geofencing
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-950/40 border border-rose-800/60 flex items-start space-x-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 flex items-start space-x-2.5 text-xs">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-300" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                Facility Code *
              </label>
              <input
                type="text"
                placeholder="e.g. MoSJE-NAPDDR-01"
                value={facilityCode}
                onChange={(e) => setFacilityCode(e.target.value)}
                className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-slate-500 uppercase placeholder-slate-500"
                required
              />
            </div>

            {/* Custom Modern Dropdown with Add Custom Option */}
            <div className="relative" ref={dropdownRef}>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                Category *
              </label>

              <button
                type="button"
                onClick={() => {
                  setIsDropdownOpen((prev) => !prev);
                  setIsCreatingCustom(false);
                }}
                className={`w-full bg-[#0B0F17] border ${
                  isDropdownOpen ? 'border-indigo-500 ring-1 ring-indigo-500/30' : 'border-slate-700 hover:border-slate-500'
                } rounded-lg p-2.5 text-sm text-left text-slate-100 flex items-center justify-between transition-all group focus:outline-none`}
              >
                <div className="flex items-center space-x-2 min-w-0 pr-1">
                  <span className="font-medium text-slate-100 truncate text-xs sm:text-sm">
                    {activeCategoryMeta.label}
                  </span>
                  {activeCategoryMeta.schemeTag && (
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border flex-shrink-0 ${
                        activeCategoryMeta.schemeTag === 'CUSTOM'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                      }`}
                    >
                      {activeCategoryMeta.schemeTag}
                    </span>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ${
                    isDropdownOpen ? 'rotate-180 text-indigo-400' : 'group-hover:text-slate-300'
                  }`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-[#111827] border border-slate-700 rounded-xl shadow-2xl overflow-hidden backdrop-blur-md animate-fadeIn">
                  {/* Search Bar */}
                  <div className="p-2 border-b border-slate-800 bg-[#0E1524]">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search category or scheme..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Categories List */}
                  <div className="max-h-48 overflow-y-auto p-1.5 space-y-0.5">
                    {filteredCategories.length > 0 ? (
                      filteredCategories.map((item) => {
                        const isSelected = category === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                              setCategory(item.key);
                              setIsDropdownOpen(false);
                              setSearchQuery('');
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                              isSelected
                                ? 'bg-indigo-600/20 text-white font-semibold'
                                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center space-x-2 truncate">
                              <span className="truncate">{item.label}</span>
                              {item.schemeTag && (
                                <span
                                  className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded border ${
                                    item.schemeTag === 'CUSTOM'
                                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                      : 'bg-slate-800 border-slate-700 text-slate-400'
                                  }`}
                                >
                                  {item.schemeTag}
                                </span>
                              )}
                            </div>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 ml-2" />
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-xs text-slate-400">
                        No matching category found
                      </div>
                    )}
                  </div>

                  {/* Add Custom Category Action */}
                  <div className="p-2 border-t border-slate-800 bg-[#0E1524]">
                    {isCreatingCustom ? (
                      <div className="flex items-center space-x-1.5">
                        <input
                          type="text"
                          placeholder="e.g. Child Care Home"
                          value={customInput}
                          onChange={(e) => setCustomInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCustomCategory();
                            }
                          }}
                          className="flex-1 bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleAddCustomCategory()}
                          disabled={!customInput.trim()}
                          className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-md transition-colors"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCreatingCustom(false);
                            setCustomInput('');
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreatingCustom(true);
                          if (searchQuery.trim()) {
                            setCustomInput(searchQuery.trim());
                          }
                        }}
                        className="w-full flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-md bg-slate-800/80 hover:bg-slate-700/80 text-xs font-semibold text-indigo-300 hover:text-indigo-200 border border-slate-700/60 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add Custom Category</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
              Facility Official Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Navjyoti Drug De-Addiction & Rehabilitation Centre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-slate-500 placeholder-slate-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
              Physical Street Address *
            </label>
            <input
              type="text"
              placeholder="e.g. Plot 14, Institutional Area, Okhla Phase III"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-slate-500 placeholder-slate-500"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  GPS Coordinates *
                </span>
                {autoSplitSuccess && (
                  <span className="inline-flex items-center space-x-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full animate-fadeIn">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Auto-split applied!</span>
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsMapPickerOpen(true)}
                  className="flex items-center space-x-1.5 text-[11px] font-semibold text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 px-2.5 py-1 rounded-md transition-colors shadow-sm"
                  title="Pick location interactively on map"
                >
                  <Map className="w-3.5 h-3.5 text-blue-400" />
                  <span>Select from Map</span>
                </button>

                <button
                  type="button"
                  onClick={handleGetDeviceLocation}
                  disabled={isLocating}
                  className="flex items-center space-x-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 px-2.5 py-1 rounded-md transition-colors disabled:opacity-50"
                  title="Fetch current device GPS coordinates"
                >
                  <LocateFixed className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                  <span>{isLocating ? 'Locating...' : 'Current GPS'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Latitude *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 28.5566"
                  value={latitude}
                  onChange={(e) => handleLatitudeChange(e.target.value)}
                  onPaste={handlePasteCoordinates}
                  className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Longitude *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 77.2510"
                  value={longitude}
                  onChange={(e) => handleLongitudeChange(e.target.value)}
                  onPaste={handlePasteCoordinates}
                  className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Geofence Radius (m)
                </label>
                <input
                  type="number"
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(parseInt(e.target.value, 10) || 150)}
                  className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-1.5 flex items-center space-x-1">
              <span>💡</span>
              <span>
                Tip: Paste full coordinates (e.g.{' '}
                <code className="text-indigo-300 bg-slate-800/80 px-1 py-0.5 rounded font-mono text-[10px]">
                  28.5559, 77.3748
                </code>
                ) into either box to auto-fill both.
              </span>
            </p>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 text-sm font-bold rounded-lg bg-white hover:bg-slate-200 text-slate-950 shadow-sm transition-colors disabled:opacity-60"
            >
              {isLoading ? 'Registering...' : 'Register Facility'}
            </button>
          </div>
        </form>
      </div>

      {/* Zomato/Rapido Style Interactive Map Picker Modal */}
      <LocationPickerModal
        isOpen={isMapPickerOpen}
        initialLat={parseFloat(latitude) || 28.5566}
        initialLng={parseFloat(longitude) || 77.251}
        radiusMeters={radiusMeters || 150}
        onClose={() => setIsMapPickerOpen(false)}
        onSelectLocation={(lat, lng, locAddress) => {
          setLatitude(lat.toFixed(6));
          setLongitude(lng.toFixed(6));
          if (locAddress && (!address || address.trim().length === 0)) {
            setAddress(locAddress);
          }
          setRadiusMeters(150);
          triggerAutoSplitIndicator();
        }}
      />
    </div>
  );
};
