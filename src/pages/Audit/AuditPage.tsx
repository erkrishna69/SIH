import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { AuditLog } from '../../types/admin.types';

export const AuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getAuditLogs(actionFilter !== 'ALL' ? actionFilter : undefined);
      if (res.success && res.data) {
        setLogs(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  return (
    <div className="p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Audit Trail
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Cryptographically sealed and immutable log of all duty dispatches and mutations
          </p>
        </div>

        <button
          onClick={() => fetchLogs()}
          className="p-2 rounded-lg bg-[#111827] border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-medium text-slate-400">
            Action:
          </span>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-[#0B0F17] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500"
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
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0E1522] text-xs text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Resource</th>
                <th className="px-5 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                    No security audit logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: true,
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-100">{log.actorOfficerId}</p>
                      <p className="text-xs text-slate-400">
                        {log.actorRole}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-300">
                      {log.resourceType}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400 max-w-md truncate">
                      {log.details ? JSON.stringify(log.details) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
