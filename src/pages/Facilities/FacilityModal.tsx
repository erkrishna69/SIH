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
} from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { FacilityCategory } from '../../types/admin.types';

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
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel max-w-lg w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-n-text-muted hover:text-n-text-primary transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-n-text-primary tracking-wide">
              Register New Facility
            </h3>
            <p className="text-xs text-n-text-muted">
              Enroll premises into the master registry with 150m GPS geofencing
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start space-x-2.5 text-xs text-red-400 animate-fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-start space-x-2.5 text-xs animate-fade-in">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-n-text-secondary mb-1">
                Facility Code *
              </label>
              <input
                type="text"
                placeholder="e.g. MoSJE-NAPDDR-01"
                value={facilityCode}
                onChange={(e) => setFacilityCode(e.target.value)}
                className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary focus:outline-none focus:border-n-accent uppercase placeholder-n-text-dim input-field font-mono"
                required
              />
            </div>

            {/* Custom Modern Dropdown with Add Custom Option */}
            <div className="relative" ref={dropdownRef}>
              <label className="block text-xs font-semibold text-n-text-secondary mb-1">
                Category *
              </label>

              <button
                type="button"
                onClick={() => {
                  setIsDropdownOpen((prev) => !prev);
                  setIsCreatingCustom(false);
                }}
                className={`w-full bg-n-surface border ${
                  isDropdownOpen ? 'border-n-accent ring-1 ring-blue-500/30' : 'border-n-border hover:border-slate-500'
                } rounded-lg p-2.5 text-sm text-left text-n-text-primary flex items-center justify-between transition-all group focus:outline-none cursor-pointer`}
              >
                <div className="flex items-center space-x-2 min-w-0 pr-1">
                  <span className="font-medium text-n-text-primary truncate text-xs sm:text-sm">
                    {activeCategoryMeta.label}
                  </span>
                  {activeCategoryMeta.schemeTag && (
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border flex-shrink-0 ${
                        activeCategoryMeta.schemeTag === 'CUSTOM'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                      }`}
                    >
                      {activeCategoryMeta.schemeTag}
                    </span>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-n-text-muted transition-transform duration-200 flex-shrink-0 ${
                    isDropdownOpen ? 'rotate-180 text-blue-400' : 'group-hover:text-n-text-secondary'
                  }`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-n-elevated border border-n-border rounded-xl shadow-2xl overflow-hidden backdrop-blur-md animate-fade-in">
                  {/* Search Bar */}
                  <div className="p-2 border-b border-n-border bg-n-surface">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-n-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search category or scheme..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-n-surface border border-n-border rounded-md pl-8 pr-3 py-1.5 text-xs text-n-text-primary focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field"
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
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-blue-600/20 text-white font-semibold'
                                : 'text-n-text-secondary hover:bg-n-surface hover:text-white'
                            }`}
                          >
                            <div className="flex items-center space-x-2 truncate">
                              <span className="truncate">{item.label}</span>
                              {item.schemeTag && (
                                <span
                                  className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded border ${
                                    item.schemeTag === 'CUSTOM'
                                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                      : 'bg-n-surface border-n-border text-n-text-muted'
                                  }`}
                                >
                                  {item.schemeTag}
                                </span>
                              )}
                            </div>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-blue-400 flex-shrink-0 ml-2" />
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-xs text-n-text-muted">
                        No matching category found
                      </div>
                    )}
                  </div>

                  {/* Add Custom Category Action */}
                  <div className="p-2 border-t border-n-border bg-n-surface">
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
                          className="flex-1 bg-n-surface border border-n-border rounded-md px-2.5 py-1.5 text-xs text-n-text-primary focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleAddCustomCategory()}
                          disabled={!customInput.trim()}
                          className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold rounded-md transition-colors cursor-pointer"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCreatingCustom(false);
                            setCustomInput('');
                          }}
                          className="p-1.5 text-n-text-muted hover:text-n-text-secondary transition-colors cursor-pointer"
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
                        className="w-full flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-md bg-n-surface hover:bg-n-elevated text-xs font-semibold text-blue-300 hover:text-blue-200 border border-n-border transition-colors cursor-pointer"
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
            <label className="block text-xs font-semibold text-n-text-secondary mb-1">
              Facility Official Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Navjyoti Drug De-Addiction & Rehabilitation Centre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-n-text-secondary mb-1">
              Physical Street Address *
            </label>
            <input
              type="text"
              placeholder="e.g. Plot 14, Institutional Area, Okhla Phase III"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-n-text-secondary mb-1">
              Jurisdiction Division *
            </label>
            <select
              value={jurisdictionZone}
              onChange={(e) => setJurisdictionZone(e.target.value)}
              className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary focus:outline-none focus:border-n-accent input-field cursor-pointer"
            >
              <option value="NORTH_ZONE">North Regional Division (NORTH_ZONE)</option>
              <option value="SOUTH_ZONE">South Zonal Command (SOUTH_ZONE)</option>
              <option value="EAST_ZONE">East Regional Division (EAST_ZONE)</option>
              <option value="WEST_ZONE">West Regional Division (WEST_ZONE)</option>
              <option value="CENTRAL_HQ">Central Inspection Division (CENTRAL_HQ)</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-n-text-secondary">
                  GPS Coordinates *
                </span>
                {autoSplitSuccess && (
                  <span className="inline-flex items-center space-x-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full animate-fade-in">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Auto-split applied!</span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleGetDeviceLocation}
                disabled={isLocating}
                className="flex items-center space-x-1 text-[11px] font-semibold text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 px-2 py-0.5 rounded transition-colors disabled:opacity-50 cursor-pointer"
                title="Fetch current device GPS coordinates"
              >
                <LocateFixed className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Locating...' : 'Current GPS'}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-n-text-muted mb-1">
                  Latitude *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 28.5566"
                  value={latitude}
                  onChange={(e) => handleLatitudeChange(e.target.value)}
                  onPaste={handlePasteCoordinates}
                  className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-n-text-muted mb-1">
                  Longitude *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 77.2510"
                  value={longitude}
                  onChange={(e) => handleLongitudeChange(e.target.value)}
                  onPaste={handlePasteCoordinates}
                  className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-n-text-muted mb-1">
                  Geofence Radius (m)
                </label>
                <input
                  type="number"
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(parseInt(e.target.value, 10) || 150)}
                  className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary focus:outline-none focus:border-n-accent input-field font-mono"
                />
              </div>
            </div>

            <p className="text-[11px] text-n-text-muted mt-1.5 flex items-center space-x-1">
              <span>💡</span>
              <span>
                Tip: Paste full coordinates (e.g.{' '}
                <code className="text-blue-300 bg-n-surface px-1 py-0.5 rounded font-mono text-[10px] border border-n-border">
                  28.5559, 77.3748
                </code>
                ) into either box to auto-fill both.
              </span>
            </p>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-n-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-n-surface text-n-text-secondary hover:bg-n-elevated hover:text-n-text-primary border border-n-border transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary px-5 py-2 text-sm font-bold disabled:opacity-60"
            >
              {isLoading ? 'Registering...' : 'Register Facility'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
