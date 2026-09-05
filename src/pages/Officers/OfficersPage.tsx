import React, { useState, useEffect, useMemo } from 'react';
import {
  RefreshCw, UserPlus, Search, KeyRound, Edit2,
  ShieldOff, ShieldCheck, Filter, CheckCircle2, AlertCircle, X,
} from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Officer, Role } from '../../types/admin.types';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { OfficerAvatar } from './components/OfficerAvatar';
import { OfficerFormModal } from './components/OfficerFormModal';
import { DeactivateOfficerModal } from './components/DeactivateOfficerModal';
import { ResetPinModal } from './components/ResetPinModal';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export const OfficersPage: React.FC = () => {
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isResetPinModalOpen, setIsResetPinModalOpen] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchOfficers = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getOfficers(true);
      if (res.success && res.data) setOfficers(res.data);
    } catch (err: any) {
      console.error('Failed to fetch officers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchOfficers(); }, []);

  const filteredOfficers = useMemo(() => {
    return officers.filter((officer) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const fields = [officer.name, officer.officerId, officer.badgeNumber, officer.email, officer.jurisdictionZone];
        if (!fields.some((f) => (f || '').toLowerCase().includes(q))) return false;
      }
      if (roleFilter !== 'ALL' && officer.role !== roleFilter) return false;
      if (statusFilter === 'ACTIVE' && officer.isActive === false) return false;
      if (statusFilter === 'DEACTIVATED' && officer.isActive !== false) return false;
      return true;
    });
  }, [officers, searchQuery, roleFilter, statusFilter]);

  const handleOpenCreateModal = () => { setSelectedOfficer(null); setFormMode('create'); setIsFormModalOpen(true); };
  const handleOpenEditModal = (o: Officer) => { setSelectedOfficer(o); setFormMode('edit'); setIsFormModalOpen(true); };
  const handleOpenDeactivateModal = (o: Officer) => { setSelectedOfficer(o); setIsDeactivateModalOpen(true); };
  const handleOpenResetPinModal = (o: Officer) => { setSelectedOfficer(o); setIsResetPinModalOpen(true); };

  const handleReactivateOfficer = async (officer: Officer) => {
    try {
      const res = await AdminService.reactivateOfficer(officer.id);
      if (res.success) { showToast(`Account for ${officer.name} successfully reactivated.`); fetchOfficers(); }
      else showToast(res.error || 'Failed to reactivate officer.', 'error');
    } catch (err: any) {
      showToast(err.message || 'Failed to reactivate officer.', 'error');
    }
  };

  const getRoleBadgeStyle = (role: Role) => {
    switch (role) {
      case 'ADMIN': case 'SUPER_ADMIN': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'SUPERVISOR': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default: return 'bg-n-elevated text-n-text-secondary border-n-border';
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border shadow-modal flex items-center gap-3 animate-slide-up ${
          toast.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-400'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span className="text-xs font-medium">{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-n-text-muted hover:text-n-text-primary transition-colors cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-n-text-primary tracking-tight">Field Officer Management</h2>
          <p className="text-xs text-n-text-muted mt-0.5">Command Center roster, regional deployment, role authorization, and credential security</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => fetchOfficers()} className="btn-secondary p-2 cursor-pointer" title="Refresh Directory" aria-label="Refresh officers">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={handleOpenCreateModal} className="btn-primary text-xs px-3.5 py-2 inline-flex items-center space-x-1.5 cursor-pointer">
            <UserPlus className="w-4 h-4" />
            <span>Register Officer</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-n-card border border-n-border rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-card">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-n-text-dim" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by officer name, staff ID, badge number, or division..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-n-surface border border-n-border text-n-text-primary text-xs input-field placeholder-n-text-dim"
          />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-n-surface border border-n-border rounded-lg px-2.5 py-1.5">
            <Filter className="w-3.5 h-3.5 text-n-text-dim" />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="bg-transparent text-xs text-n-text-secondary focus:outline-none cursor-pointer">
              <option value="ALL">All Roles</option>
              <option value="OFFICER">Officer</option>
              <option value="SUPERVISOR">Supervisor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5 bg-n-surface border border-n-border rounded-lg px-2.5 py-1.5">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-transparent text-xs text-n-text-secondary focus:outline-none cursor-pointer">
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="DEACTIVATED">Deactivated Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Officers Table */}
      {isLoading ? (
        <LoadingSkeleton type="table" rows={6} />
      ) : filteredOfficers.length === 0 ? (
        <div className="bg-n-card border border-n-border rounded-xl shadow-card">
          <EmptyState
            title={searchQuery || roleFilter !== 'ALL' || statusFilter !== 'ALL' ? 'No officers match your filters' : 'No officers registered'}
            description="Register a new officer to add them to the Command Gateway roster."
            actionLabel="Register Officer"
            onAction={handleOpenCreateModal}
          />
        </div>
      ) : (
        <div className="bg-n-card border border-n-border rounded-xl overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-n-surface text-xs text-n-text-muted font-medium border-b border-n-border">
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
              <tbody className="divide-y divide-n-border/60">
                {filteredOfficers.map((officer, idx) => {
                  const isDeactivated = officer.isActive === false;
                  return (
                    <tr key={officer.id} className={`table-row-hover animate-fade-in ${isDeactivated ? 'opacity-60' : ''}`} style={{ animationDelay: `${idx * 30}ms` }}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <OfficerAvatar name={officer.name} avatar={officer.avatar} size="md" />
                          <div className="min-w-0">
                            <div className="font-medium text-n-text-primary text-sm truncate flex items-center gap-2">
                              <span>{officer.name}</span>
                              {isDeactivated && (
                                <span className="px-1.5 py-0.5 rounded text-2xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 uppercase">
                                  Deactivated
                                </span>
                              )}
                            </div>
                            <div className="text-2xs text-n-text-muted truncate">{officer.email || 'No email registered'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-mono font-medium text-n-text-secondary">{officer.officerId}</td>
                      <td className="px-5 py-3.5 text-xs font-mono text-n-text-muted">{officer.badgeNumber}</td>
                      <td className="px-5 py-3.5 text-xs text-n-text-muted">{officer.jurisdictionZone}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded text-2xs font-semibold border ${getRoleBadgeStyle(officer.role)}`}>{officer.role}</span>
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge status={officer.connectionStatus || 'OFFLINE'} /></td>
                      <td className="px-5 py-3.5 text-xs font-medium">
                        <span className={`px-2 py-0.5 rounded border tabular-nums ${(officer.activeTasksCount || 0) > 0 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-n-elevated text-n-text-muted border-n-border'}`}>
                          {officer.activeTasksCount || 0} Active
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => handleOpenEditModal(officer)} className="p-1.5 rounded-lg text-n-text-muted hover:text-n-text-primary hover:bg-n-elevated transition-colors cursor-pointer" title="Edit Officer Profile">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleOpenResetPinModal(officer)} className="p-1.5 rounded-lg text-n-text-muted hover:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer" title="Reset Temporary PIN">
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          {isDeactivated ? (
                            <button onClick={() => handleReactivateOfficer(officer)} className="p-1.5 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer" title="Reactivate Officer Account">
                              <ShieldCheck className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button onClick={() => handleOpenDeactivateModal(officer)} className="p-1.5 rounded-lg text-n-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer" title="Deactivate Officer Account">
                              <ShieldOff className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OfficerFormModal isOpen={isFormModalOpen} mode={formMode} officer={selectedOfficer} onClose={() => setIsFormModalOpen(false)} onSuccess={() => { showToast(formMode === 'create' ? 'Officer registered successfully.' : 'Officer details updated successfully.'); fetchOfficers(); }} />
      <DeactivateOfficerModal isOpen={isDeactivateModalOpen} officer={selectedOfficer} onClose={() => setIsDeactivateModalOpen(false)} onSuccess={() => { showToast('Officer account deactivated.'); fetchOfficers(); }} />
      <ResetPinModal isOpen={isResetPinModalOpen} officer={selectedOfficer} onClose={() => setIsResetPinModalOpen(false)} onSuccess={() => { showToast('Temporary PIN updated successfully.'); fetchOfficers(); }} />
    </div>
  );
};
