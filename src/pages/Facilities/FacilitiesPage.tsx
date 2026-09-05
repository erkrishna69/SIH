import React, { useState, useEffect } from 'react';
import { Plus, Search, MapPin, RefreshCw, QrCode } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Facility } from '../../types/admin.types';
import { FacilityModal } from './FacilityModal';
import { FacilityQrModal } from './FacilityQrModal';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export const FacilitiesPage: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [categories, setCategories] = useState<string[]>([
    'DE_ADDICTION', 'OLD_AGE_HOME', 'HOSTEL', 'SCHOOL', 'COMMERCIAL', 'HOSPITAL', 'FOOD_OUTLET',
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

  useEffect(() => { loadCategories(); }, []);
  useEffect(() => { fetchFacilities(); }, [categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFacilities();
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-n-text-primary">
            Facilities
          </h2>
          <p className="text-xs text-n-text-muted mt-0.5">
            Registered premises, 150m GPS geofencing, and category directories
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => fetchFacilities()}
            className="btn-secondary p-2 cursor-pointer"
            title="Refresh"
            aria-label="Refresh facilities"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary text-xs px-3.5 py-2 inline-flex items-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register Facility</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-n-card border border-n-border rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-4 shadow-card">
        <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2 flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-n-text-dim" />
          <input
            type="text"
            placeholder="Search facility name, code, or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-n-text-primary placeholder-n-text-dim focus:outline-none"
          />
        </form>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-medium text-n-text-muted">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-n-surface border border-n-border rounded-lg px-2.5 py-1.5 text-xs text-n-text-secondary focus:outline-none focus:border-n-accent transition-colors cursor-pointer"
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
      {isLoading ? (
        <LoadingSkeleton type="table" rows={6} />
      ) : facilities.length === 0 ? (
        <div className="bg-n-card border border-n-border rounded-xl shadow-card">
          <EmptyState
            title="No facilities found"
            description="Register a new facility to begin tracking enrolled premises."
            icon={MapPin}
            actionLabel="Register Facility"
            onAction={() => setIsModalOpen(true)}
          />
        </div>
      ) : (
        <div className="bg-n-card border border-n-border rounded-xl overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-n-surface text-xs text-n-text-muted font-medium border-b border-n-border">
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
              <tbody className="divide-y divide-n-border/60">
                {facilities.map((fac, idx) => {
                  const coords = fac.location?.coordinates || [0, 0];
                  return (
                    <tr key={fac._id} className="table-row-hover animate-fade-in" style={{ animationDelay: `${idx * 30}ms` }}>
                      <td className="px-5 py-3.5 text-xs font-medium text-n-text-secondary font-mono">
                        {fac.facilityCode}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-n-text-primary">{fac.name}</p>
                        <p className="text-2xs text-n-text-muted truncate max-w-xs">{fac.address}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded text-2xs font-medium bg-n-elevated text-n-text-secondary border border-n-border">
                          {fac.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-n-text-muted">
                        {fac.jurisdictionZone}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-n-text-muted">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-n-text-dim flex-shrink-0" />
                          <span className="font-mono tabular-nums">
                            {coords[1].toFixed(4)}, {coords[0].toFixed(4)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-n-text-muted tabular-nums">
                        {fac.radiusMeters}m
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                          Active
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setSelectedFacilityForQr(fac)}
                          className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 text-xs font-semibold transition-colors cursor-pointer"
                          title="View / Print Official QR Code"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>View QR</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FacilityModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={() => { fetchFacilities(); loadCategories(); }} />
      {selectedFacilityForQr && <FacilityQrModal facility={selectedFacilityForQr} onClose={() => setSelectedFacilityForQr(null)} />}
    </div>
  );
};
