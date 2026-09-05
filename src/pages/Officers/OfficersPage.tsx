import React, { useState, useEffect, useMemo } from 'react';
import {
  RefreshCw,
  UserPlus,
  Search,
  KeyRound,
  Edit2,
  ShieldOff,
  ShieldCheck,
  Filter,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Officer, Role } from '../../types/admin.types';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { OfficerAvatar } from './components/OfficerAvatar';
import { OfficerFormModal } from './components/OfficerFormModal';
import { DeactivateOfficerModal } from './components/DeactivateOfficerModal';
import { ResetPinModal } from './components/ResetPinModal';

export const OfficersPage: React.FC = () => {
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL'); // 'ALL' | 'ACTIVE' | 'DEACTIVATED'

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);

  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isResetPinModalOpen, setIsResetPinModalOpen] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchOfficers = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getOfficers(true);
      if (res.success && res.data) {
        setOfficers(res.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch officers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOfficers();
  }, []);

  // Filtered officers list
  const filteredOfficers = useMemo(() => {
    return officers.filter((officer) => {
      // Search query matches name, officerId, badgeNumber, or email
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = (officer.name || '').toLowerCase().includes(query);
        const matchesStaffId = (officer.officerId || '').toLowerCase().includes(query);
        const matchesBadge = (officer.badgeNumber || '').toLowerCase().includes(query);
        const matchesEmail = (officer.email || '').toLowerCase().includes(query);
        const matchesZone = (officer.jurisdictionZone || '').toLowerCase().includes(query);

        if (!matchesName && !matchesStaffId && !matchesBadge && !matchesEmail && !matchesZone) {
          return false;
        }
      }

      // Role filter
      if (roleFilter !== 'ALL' && officer.role !== roleFilter) {
        return false;
      }

      // Status filter
      if (statusFilter === 'ACTIVE' && officer.isActive === false) {
        return false;
      }
      if (statusFilter === 'DEACTIVATED' && officer.isActive !== false) {
        return false;
      }

      return true;
    });
  }, [officers, searchQuery, roleFilter, statusFilter]);

  // Handlers for modal actions
  const handleOpenCreateModal = () => {
    setSelectedOfficer(null);
    setFormMode('create');
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (officer: Officer) => {
    setSelectedOfficer(officer);
    setFormMode('edit');
    setIsFormModalOpen(true);
  };

  const handleOpenDeactivateModal = (officer: Officer) => {
    setSelectedOfficer(officer);
    setIsDeactivateModalOpen(true);
  };

  const handleOpenResetPinModal = (officer: Officer) => {
    setSelectedOfficer(officer);
    setIsResetPinModalOpen(true);
  };

  const handleReactivateOfficer = async (officer: Officer) => {
    try {
      const res = await AdminService.reactivateOfficer(officer.id);
      if (res.success) {
        showToast(`Account for ${officer.name} successfully reactivated.`);
        fetchOfficers();
      } else {
        showToast(res.error || 'Failed to reactivate officer.', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to reactivate officer.', 'error');
    }
  };

  const getRoleBadgeStyle = (role: Role) => {
    switch (role) {
      case 'ADMIN':
      case 'SUPER_ADMIN':
        return 'bg-purple-950/70 text-purple-300 border-purple-800/60';
      case 'SUPERVISOR':
        return 'bg-blue-950/70 text-blue-300 border-blue-800/60';
      case 'OFFICER':
      case 'INSPECTOR':
      default:
        return 'bg-slate-800/80 text-slate-300 border-slate-700/60';
    }
  };

  return (
    <div className="p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-3 animate-slideIn ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-700/80 text-emerald-200'
              : 'bg-rose-950/90 border-rose-700/80 text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span className="text-xs font-medium">{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Field Officer Management
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Command Center roster, regional deployment, role authorization, and credential security
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchOfficers()}
            className="p-2 rounded-xl bg-[#111827] border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
            title="Refresh Directory"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Register Officer
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by officer name, staff ID, badge number, or division..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-500 transition-colors"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex items-center gap-2.5">
          {/* Role Filter */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-slate-900">All Roles</option>
              <option value="OFFICER" className="bg-slate-900">Officer</option>
              <option value="SUPERVISOR" className="bg-slate-900">Supervisor</option>
              <option value="ADMIN" className="bg-slate-900">Admin</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-slate-900">All Statuses</option>
              <option value="ACTIVE" className="bg-slate-900">Active Only</option>
              <option value="DEACTIVATED" className="bg-slate-900">Deactivated Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Officers Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0E1522] text-xs text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Officer</th>
                <th className="px-5 py-3.5">Staff ID</th>
                <th className="px-5 py-3.5">Badge</th>
                <th className="px-5 py-3.5">Jurisdiction Zone</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Active Duties</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredOfficers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-500">
                    {searchQuery || roleFilter !== 'ALL' || statusFilter !== 'ALL'
                      ? 'No field officers match your filter criteria.'
                      : 'No field officers registered in Command Gateway.'}
                  </td>
                </tr>
              ) : (
                filteredOfficers.map((officer) => {
                  const isDeactivated = officer.isActive === false;

                  return (
                    <tr
                      key={officer.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isDeactivated ? 'opacity-60 bg-slate-950/20' : ''
                      }`}
                    >
                      {/* Officer: Avatar + Name + Email */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <OfficerAvatar
                            name={officer.name}
                            avatar={officer.avatar}
                            size="md"
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-slate-100 text-sm truncate flex items-center gap-2">
                              <span>{officer.name}</span>
                              {isDeactivated && (
                                <span className="px-1.5 py-0.2 rounded text-3xs font-semibold bg-rose-950/80 text-rose-300 border border-rose-800/60 uppercase">
                                  Deactivated
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 truncate">
                              {officer.email || 'No email registered'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Staff ID */}
                      <td className="px-5 py-3.5 text-xs font-mono font-medium text-slate-200">
                        {officer.officerId}
                      </td>

                      {/* Badge Number */}
                      <td className="px-5 py-3.5 text-xs font-mono text-slate-300">
                        {officer.badgeNumber}
                      </td>

                      {/* Jurisdiction */}
                      <td className="px-5 py-3.5 text-xs text-slate-400">
                        {officer.jurisdictionZone}
                      </td>

                      {/* Role */}
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded text-2xs font-semibold border ${getRoleBadgeStyle(
                            officer.role
                          )}`}
                        >
                          {officer.role}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={officer.connectionStatus || 'OFFLINE'} />
                        </div>
                      </td>

                      {/* Active Duties */}
                      <td className="px-5 py-3.5 text-xs font-medium">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            (officer.activeTasksCount || 0) > 0
                              ? 'bg-amber-950/60 text-amber-300 border-amber-800/50'
                              : 'bg-slate-800/80 text-slate-400 border-slate-700/50'
                          }`}
                        >
                          {officer.activeTasksCount || 0} Active
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit Details */}
                          <button
                            onClick={() => handleOpenEditModal(officer)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Edit Officer Profile"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Reset PIN */}
                          <button
                            onClick={() => handleOpenResetPinModal(officer)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-slate-800 transition-colors"
                            title="Reset Temporary PIN"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          {/* Deactivate / Reactivate */}
                          {isDeactivated ? (
                            <button
                              onClick={() => handleReactivateOfficer(officer)}
                              className="p-1.5 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 transition-colors"
                              title="Reactivate Officer Account"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleOpenDeactivateModal(officer)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                              title="Deactivate Officer Account"
                            >
                              <ShieldOff className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal (Create / Edit) */}
      <OfficerFormModal
        isOpen={isFormModalOpen}
        mode={formMode}
        officer={selectedOfficer}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={() => {
          showToast(
            formMode === 'create'
              ? 'Officer registered successfully.'
              : 'Officer details updated successfully.'
          );
          fetchOfficers();
        }}
      />

      {/* Deactivate Modal */}
      <DeactivateOfficerModal
        isOpen={isDeactivateModalOpen}
        officer={selectedOfficer}
        onClose={() => setIsDeactivateModalOpen(false)}
        onSuccess={() => {
          showToast('Officer account deactivated.');
          fetchOfficers();
        }}
      />

      {/* Reset PIN Modal */}
      <ResetPinModal
        isOpen={isResetPinModalOpen}
        officer={selectedOfficer}
        onClose={() => setIsResetPinModalOpen(false)}
        onSuccess={() => {
          showToast('Temporary PIN updated successfully.');
          fetchOfficers();
        }}
      />
    </div>
  );
};
