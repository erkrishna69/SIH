import React, { useState, useEffect } from 'react';
import { Plus, Search, MapPin, RefreshCw, QrCode } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Facility } from '../../types/admin.types';
import { FacilityModal } from './FacilityModal';
import { FacilityQrModal } from './FacilityQrModal';

export const FacilitiesPage: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [categories, setCategories] = useState<string[]>([
    'DE_ADDICTION',
    'OLD_AGE_HOME',
    'HOSTEL',
    'SCHOOL',
    'COMMERCIAL',
    'HOSPITAL',
    'FOOD_OUTLET',
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedFacilityForQr, setSelectedFacilityForQr] = useState<Facility | null>(null);

  const loadCategories = async () => {
    try {
      const res = await AdminService.getCategories();
      if (res.success && Array.isArray(res.data)) {
        setCategories(res.data);
      }
    } catch {
      // Retain fallback defaults
    }
  };

  const fetchFacilities = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getFacilities({
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        search: searchQuery || undefined,
      });
      if (res.success && res.data) {
        setFacilities(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    fetchFacilities();
  }, [categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFacilities();
  };

  return (
    <div className="p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Facilities
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Registered premises, 150m GPS geofencing, and category directories
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => fetchFacilities()}
            className="p-2 rounded-lg bg-[#111827] border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register Facility</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2 flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search facility name, code, or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </form>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-medium text-slate-400">
            Category:
          </span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#0B0F17] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Facilities Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0E1522] text-xs text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="px-5 py-3">Facility Code</th>
                <th className="px-5 py-3">Premises Name</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Zone</th>
                <th className="px-5 py-3">Coordinates</th>
                <th className="px-5 py-3">Radius</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">QR Token</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {facilities.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-sm text-slate-500">
                    No facilities found.
                  </td>
                </tr>
              ) : (
                facilities.map((fac) => {
                  const coords = fac.location?.coordinates || [0, 0];
                  return (
                    <tr key={fac._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-200">
                        {fac.facilityCode}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-100">{fac.name}</p>
                        <p className="text-xs text-slate-400 truncate max-w-xs">{fac.address}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                          {fac.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400">
                        {fac.jurisdictionZone}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                          <span>
                            {coords[1].toFixed(4)}, {coords[0].toFixed(4)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400">
                        {fac.radiusMeters}m
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          Active
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setSelectedFacilityForQr(fac)}
                          className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition-colors shadow-sm"
                          title="View / Print Official QR Code"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>View QR</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Facility Registration Modal */}
      <FacilityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          fetchFacilities();
          loadCategories();
        }}
      />

      {/* Official Facility QR Code Modal */}
      {selectedFacilityForQr && (
        <FacilityQrModal
          facility={selectedFacilityForQr}
          onClose={() => setSelectedFacilityForQr(null)}
        />
      )}
    </div>
  );
};
