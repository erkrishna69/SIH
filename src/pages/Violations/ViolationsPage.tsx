import React, { useState, useEffect } from 'react';
import { RefreshCw, Wrench } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Violation, ViolationStatus } from '../../types/admin.types';
import { StatusBadge } from '../../components/ui/StatusBadge';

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

  useEffect(() => {
    fetchViolations();
  }, [severityFilter, statusFilter]);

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
    <div className="p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Safety Violations
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Reported field infractions requiring remediation and tracking
          </p>
        </div>

        <button
          onClick={() => fetchViolations()}
          className="p-2 rounded-lg bg-[#111827] border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-slate-400">
              Severity:
            </span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-[#0B0F17] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-slate-400">
              Status:
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#0B0F17] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="REPORTED">Reported</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Violations Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {violations.length === 0 ? (
          <div className="col-span-full bg-[#111827] border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
            No safety violations found.
          </div>
        ) : (
          violations.map((violation) => {
            const isCritical = violation.severity === 'CRITICAL' || violation.severity === 'HIGH';
            return (
              <div
                key={violation.id}
                className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        isCritical
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {violation.severity} Severity
                    </span>
                    <StatusBadge status={violation.status} />
                  </div>

                  <h3 className="font-semibold text-sm text-slate-100 mb-1">
                    {violation.title}
                  </h3>

                  <p className="text-xs text-slate-400 font-medium mb-2">
                    {violation.facilityName} ({violation.facilityCode})
                  </p>

                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {violation.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    <p>Reported by {violation.reportedBy}</p>
                    <p>{violation.reportedAt}</p>
                  </div>

                  {violation.status !== 'RESOLVED' && violation.status !== 'CLOSED' && (
                    <button
                      onClick={() => {
                        setSelectedViolation(violation);
                        setNewStatus('RESOLVED');
                      }}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white hover:bg-slate-200 text-slate-950 transition-colors flex items-center space-x-1"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Update</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Resolution Modal */}
      {selectedViolation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-base font-semibold text-white mb-1">
              Update Status
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              {selectedViolation.title} — {selectedViolation.facilityName}
            </p>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  New Status *
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ViolationStatus)}
                  className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2 text-sm text-slate-100 focus:outline-none focus:border-slate-500"
                >
                  <option value="ASSIGNED">Assigned to Technician</option>
                  <option value="IN_PROGRESS">In Progress / Under Repair</option>
                  <option value="RESOLVED">Resolved / Remediated</option>
                  <option value="CLOSED">Closed & Verified</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Resolution Notes
                </label>
                <textarea
                  value={repairNotes}
                  onChange={(e) => setRepairNotes(e.target.value)}
                  placeholder="e.g. Defective wiring replaced with certified conduit."
                  rows={3}
                  className="w-full bg-[#0B0F17] border border-slate-700 rounded-lg p-2 text-sm text-slate-100 focus:outline-none focus:border-slate-500 placeholder-slate-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedViolation(null)}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-1.5 text-xs font-bold rounded-lg bg-white hover:bg-slate-200 text-slate-950 shadow-sm transition-colors"
                >
                  {isUpdating ? 'Updating...' : 'Save Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
