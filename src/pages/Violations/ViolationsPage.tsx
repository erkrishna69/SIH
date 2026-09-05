import React, { useState, useEffect } from 'react';
import { RefreshCw, Wrench, AlertTriangle, Loader2, X } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Violation, ViolationStatus } from '../../types/admin.types';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';

const severityColorMap: Record<string, { bg: string; text: string; border: string }> = {
  CRITICAL: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
  HIGH: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20' },
  MEDIUM: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  LOW: { bg: 'bg-n-elevated', text: 'text-n-text-secondary', border: 'border-n-border' },
};

export const ViolationsPage: React.FC = () => {
  const [violations, setViolations] = useState<Violation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);
  const [newStatus, setNewStatus] = useState<ViolationStatus>('IN_PROGRESS');
  const [repairNotes, setRepairNotes] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const fetchViolations = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getViolations({
        severity: severityFilter !== 'ALL' ? severityFilter : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
      });
      if (res.success && res.data) {
        setViolations(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchViolations(); }, [severityFilter, statusFilter]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedViolation) return;
    setIsUpdating(true);
    try {
      const res = await AdminService.updateViolationStatus(selectedViolation.id, newStatus, repairNotes);
      if (res.success) {
        setSelectedViolation(null);
        setRepairNotes('');
        fetchViolations();
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-n-text-primary">
            Safety Violations
          </h2>
          <p className="text-xs text-n-text-muted mt-0.5">
            Reported field infractions requiring remediation and tracking
          </p>
        </div>
        <button
          onClick={() => fetchViolations()}
          className="btn-secondary p-2 cursor-pointer"
          title="Refresh"
          aria-label="Refresh violations"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-n-card border border-n-border rounded-xl p-3.5 flex flex-wrap items-center gap-4 shadow-card">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-medium text-n-text-muted">Severity:</span>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-n-surface border border-n-border rounded-lg px-2.5 py-1.5 text-xs text-n-text-secondary focus:outline-none focus:border-n-accent transition-colors cursor-pointer"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-medium text-n-text-muted">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-n-surface border border-n-border rounded-lg px-2.5 py-1.5 text-xs text-n-text-secondary focus:outline-none focus:border-n-accent transition-colors cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="REPORTED">Reported</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Violations Cards Grid */}
      {isLoading ? (
        <LoadingSkeleton type="card" rows={6} />
      ) : violations.length === 0 ? (
        <div className="bg-n-card border border-n-border rounded-xl shadow-card">
          <EmptyState
            icon={AlertTriangle}
            title="No safety violations found"
            description="No infractions match your filter criteria."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {violations.map((violation, idx) => {
            const sev = (violation.severity || '').toUpperCase();
            const isCritical = sev === 'CRITICAL' || sev === 'HIGH';
            const sevColors = severityColorMap[sev] || severityColorMap.LOW;

            return (
              <div
                key={violation.id}
                className={`bg-n-card border rounded-xl p-5 shadow-card hover:shadow-card-hover hover-lift transition-all duration-200 flex flex-col justify-between animate-fade-in-up ${
                  isCritical ? 'border-glow-danger' : 'border-n-border hover:border-n-border-hover'
                }`}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className={`px-2 py-0.5 rounded text-2xs font-semibold ${sevColors.bg} ${sevColors.text} border ${sevColors.border}`}>
                      {violation.severity} Severity
                    </span>
                    <StatusBadge status={violation.status} />
                  </div>

                  <h3 className="font-semibold text-sm text-n-text-primary mb-1">
                    {violation.title}
                  </h3>
                  <p className="text-xs text-n-text-muted font-medium mb-2">
                    {violation.facilityName} ({violation.facilityCode})
                  </p>
                  <p className="text-xs text-n-text-secondary leading-relaxed mb-4">
                    {violation.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-n-border flex items-center justify-between">
                  <div className="text-2xs text-n-text-dim">
                    <p>Reported by {violation.reportedBy}</p>
                    <p>{violation.reportedAt}</p>
                  </div>
                  {violation.status !== 'RESOLVED' && violation.status !== 'CLOSED' && (
                    <button
                      onClick={() => {
                        setSelectedViolation(violation);
                        setNewStatus('RESOLVED');
                      }}
                      className="btn-primary text-xs px-2.5 py-1 inline-flex items-center space-x-1 cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Update</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Resolution Modal */}
      {selectedViolation && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setSelectedViolation(null)}>
          <div className="modal-panel max-w-md w-full p-6 relative">
            <button
              onClick={() => setSelectedViolation(null)}
              className="absolute top-4 right-4 text-n-text-muted hover:text-n-text-primary transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-semibold text-n-text-primary mb-1">
              Update Status
            </h3>
            <p className="text-xs text-n-text-muted mb-4">
              {selectedViolation.title} — {selectedViolation.facilityName}
            </p>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-n-text-secondary mb-1.5">
                  New Status <span className="text-red-400">*</span>
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ViolationStatus)}
                  className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary input-field cursor-pointer"
                >
                  <option value="ASSIGNED">Assigned to Technician</option>
                  <option value="IN_PROGRESS">In Progress / Under Repair</option>
                  <option value="RESOLVED">Resolved / Remediated</option>
                  <option value="CLOSED">Closed & Verified</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-n-text-secondary mb-1.5">
                  Resolution Notes
                </label>
                <textarea
                  value={repairNotes}
                  onChange={(e) => setRepairNotes(e.target.value)}
                  placeholder="e.g. Defective wiring replaced with certified conduit."
                  rows={3}
                  className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary input-field placeholder-n-text-dim resize-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-n-border">
                <button type="button" onClick={() => setSelectedViolation(null)} className="btn-secondary text-sm cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isUpdating} className="btn-primary text-sm inline-flex items-center space-x-1.5 cursor-pointer">
                  {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>{isUpdating ? 'Updating...' : 'Save Status'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
