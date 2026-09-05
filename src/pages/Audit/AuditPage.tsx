import React, { useState, useEffect } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { AuditLog } from '../../types/admin.types';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';

const actionColorMap: Record<string, string> = {
  INSPECTION_ASSIGNED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  INSPECTION_CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
  FACILITY_REGISTERED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  VIOLATION_REPORTED: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  VIOLATION_STATUS_CHANGED: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
};

export const AuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getAuditLogs(actionFilter !== 'ALL' ? actionFilter : undefined);
      if (res.success && res.data) setLogs(res.data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, [actionFilter]);

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-n-text-primary">Audit Trail</h2>
          <p className="text-xs text-n-text-muted mt-0.5">
            Cryptographically sealed and immutable log of all duty dispatches and mutations
          </p>
        </div>
        <button onClick={() => fetchLogs()} className="btn-secondary p-2 cursor-pointer" title="Refresh" aria-label="Refresh audit logs">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-n-card border border-n-border rounded-xl p-3.5 flex items-center justify-between shadow-card">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-medium text-n-text-muted">Action:</span>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-n-surface border border-n-border rounded-lg px-2.5 py-1.5 text-xs text-n-text-secondary focus:outline-none focus:border-n-accent transition-colors cursor-pointer"
          >
            <option value="ALL">All Actions</option>
            <option value="INSPECTION_ASSIGNED">Inspection Assigned</option>
            <option value="INSPECTION_CANCELLED">Inspection Cancelled</option>
            <option value="FACILITY_REGISTERED">Facility Registered</option>
            <option value="VIOLATION_REPORTED">Violation Reported</option>
            <option value="VIOLATION_STATUS_CHANGED">Violation Status Changed</option>
          </select>
        </div>
      </div>

      {/* Audit Logs Table */}
      {isLoading ? (
        <LoadingSkeleton type="table" rows={8} />
      ) : logs.length === 0 ? (
        <div className="bg-n-card border border-n-border rounded-xl shadow-card">
          <EmptyState
            icon={ShieldCheck}
            title="No security audit logs"
            description="Logs will appear here as duty dispatches, facility registrations, and credential mutations are recorded."
          />
        </div>
      ) : (
        <div className="bg-n-card border border-n-border rounded-xl overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-n-surface text-xs text-n-text-muted font-medium border-b border-n-border">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Resource</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-n-border/60">
                {logs.map((log, idx) => {
                  const actionStyle = actionColorMap[log.action] || 'bg-n-elevated text-n-text-secondary border-n-border';
                  return (
                    <tr key={log._id} className="table-row-hover animate-fade-in" style={{ animationDelay: `${idx * 30}ms` }}>
                      <td className="px-5 py-3.5 text-xs text-n-text-muted whitespace-nowrap font-mono tabular-nums">
                        {new Date(log.createdAt).toLocaleString('en-US', {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
                        })}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-n-text-primary text-sm font-mono">{log.actorOfficerId}</p>
                        <p className="text-2xs text-n-text-muted">{log.actorRole}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-2xs font-semibold border ${actionStyle}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-n-text-secondary">{log.resourceType}</td>
                      <td className="px-5 py-3.5 text-2xs text-n-text-muted max-w-md truncate font-mono">
                        {log.details ? JSON.stringify(log.details) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
