import React, { useState, useEffect } from 'react';
import { Plus, Search, Ban, RefreshCw, Eye } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Inspection } from '../../types/admin.types';
import { StatusBadge, PriorityBadge } from '../../components/ui/StatusBadge';
import { AssignInspectionModal } from './AssignInspectionModal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { InspectionReportModal } from './InspectionReportModal';

export const InspectionsPage: React.FC = () => {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [selectedReportInspection, setSelectedReportInspection] = useState<Inspection | null>(null);

  const fetchInspections = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getInspections({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        priority: priorityFilter !== 'ALL' ? priorityFilter : undefined,
      });
      if (res.success && res.data) {
        setInspections(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInspections();
  }, [statusFilter, priorityFilter]);

  const handleConfirmCancel = async (reason?: string) => {
    if (!cancelTargetId || !reason) return;
    try {
      const res = await AdminService.cancelInspection(cancelTargetId, reason);
      if (res.success) {
        setCancelTargetId(null);
        fetchInspections();
      }
    } catch (_) {}
  };

  const filtered = inspections.filter((insp) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (insp.inspectionId && insp.inspectionId.toLowerCase().includes(q)) ||
      (insp.facility?.name && insp.facility.name.toLowerCase().includes(q)) ||
      (insp.facility?.facilityCode && insp.facility.facilityCode.toLowerCase().includes(q)) ||
      (insp.inspector?.name && insp.inspector.name.toLowerCase().includes(q)) ||
      (insp.inspector?.officerId && insp.inspector.officerId.toLowerCase().includes(q))
    );
  });

  return (
    <div className="p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Inspections
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Active duties, field allocations, and verification status
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => fetchInspections()}
            className="p-2 rounded-lg bg-[#111827] border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsAssignModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Inspection</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-2 flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search facility, inspector, or duty ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center space-x-3">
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
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-slate-400">
              Priority:
            </span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-[#0B0F17] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500"
            >
              <option value="ALL">All Priorities</option>
              <option value="URGENT">Urgent</option>
              <option value="HIGH">High</option>
              <option value="NORMAL">Normal</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Inspections Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0E1522] text-xs text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="px-5 py-3">Duty ID</th>
                <th className="px-5 py-3">Facility</th>
                <th className="px-5 py-3">Inspector</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-sm text-slate-500">
                    No inspection duties found.
                  </td>
                </tr>
              ) : (
                filtered.map((insp) => (
                  <tr key={insp._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-200">
                      {insp.inspectionId || `INSP-${insp._id.slice(-6).toUpperCase()}`}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-100 text-sm">
                        {insp.facility?.name || 'Unknown Facility'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {insp.facility?.facilityCode} • {insp.facility?.category}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-100 text-sm">
                        {insp.inspector?.name || 'Unassigned'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {insp.inspector?.officerId}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400">
                      {insp.scheduledDate
                        ? new Date(insp.scheduledDate).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Immediate'}
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={insp.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={insp.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-200">
                      {insp.overallScore !== undefined && insp.overallScore !== null ? (
                        <span>{insp.overallScore}%</span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {(insp.status === 'COMPLETED' || (insp.checklistAnswers && insp.checklistAnswers.length > 0)) && (
                        <button
                          onClick={() => setSelectedReportInspection(insp)}
                          className="px-2.5 py-1 text-xs font-medium rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300 transition-colors inline-flex items-center space-x-1"
                          title="View Full Audit Report"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Report</span>
                        </button>
                      )}
                      {insp.status === 'SCHEDULED' && (
                        <button
                          onClick={() => setCancelTargetId(insp._id)}
                          className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors inline-flex items-center space-x-1"
                        >
                          <Ban className="w-3 h-3" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Modal */}
      <AssignInspectionModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        onAssignedSuccess={() => fetchInspections()}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!cancelTargetId}
        title="Cancel Inspection Duty"
        message="Are you sure you want to cancel this scheduled inspection? The assigned officer will be notified."
        requireReason={true}
        confirmLabel="Cancel Duty"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTargetId(null)}
      />

      {/* View Full Inspection Audit Report Modal */}
      <InspectionReportModal
        isOpen={!!selectedReportInspection}
        onClose={() => setSelectedReportInspection(null)}
        inspection={selectedReportInspection}
      />
    </div>
  );
};
