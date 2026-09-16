import React, { useState, useEffect } from 'react';
import {
  Building2,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { OverviewKpiData } from '../../types/admin.types';
import { KpiCard } from '../../components/ui/KpiCard';
import { AssignInspectionModal } from '../Inspections/AssignInspectionModal';
import { FacilityModal } from '../Facilities/FacilityModal';
import { NavTab } from '../../components/layout/Sidebar';

interface OverviewPageProps {
  setActiveTab: (tab: NavTab) => void;
}

const formatActivityAction = (action: string): string => {
  switch (action) {
    case 'INSPECTION_COMPLETED':
      return 'Inspection completed';
    case 'PRESENCE_VERIFIED':
      return 'Officer presence verified';
    case 'INSPECTION_ASSIGNED':
      return 'Inspection assigned';
    case 'FACILITY_REGISTERED':
      return 'Facility registered';
    case 'VIOLATION_REPORTED':
      return 'Violation reported';
    case 'VIOLATION_STATUS_CHANGED':
      return 'Violation status updated';
    case 'OFFICER_CREATED':
      return 'Officer registered';
    case 'OFFICER_DEACTIVATED':
      return 'Officer deactivated';
    case 'OFFICER_REACTIVATED':
      return 'Officer reactivated';
    default:
      return action
        .split('_')
        .map((w, idx) => (idx === 0 ? w.charAt(0) + w.slice(1).toLowerCase() : w.toLowerCase()))
        .join(' ');
  }
};

const formatActivityTarget = (log: any): string => {
  const actor = log.actorOfficerId || 'System';
  const detail =
    log.details?.facilityName ||
    log.details?.name ||
    log.details?.title ||
    log.details?.facilityCode ||
    '';
  return detail ? `${actor} · ${detail}` : actor;
};

const EXCLUDED_ACTIONS = new Set([
  'OFFICER_PHOTO_UPLOADED',
  'OFFICER_MODIFIED',
  'OFFICER_PIN_RESET',
]);

export const OverviewPage: React.FC<OverviewPageProps> = ({ setActiveTab }) => {
  const [data, setData] = useState<OverviewKpiData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [isFacilityModalOpen, setIsFacilityModalOpen] = useState<boolean>(false);

  const fetchOverview = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getOverview();
      if (res.success && res.data) {
        setData(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const kpis = data?.kpis || {
    totalFacilities: 0,
    activeTodayCount: 0,
    completedTotalCount: 0,
    criticalHazardsCount: 0,
    onlineOfficersCount: 0,
  };

  const filteredActivities = (data?.recentActivity || [])
    .filter((log) => !EXCLUDED_ACTIONS.has(log.action))
    .slice(0, 8);

  return (
    <div className="p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Overview
          </h2>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => fetchOverview()}
            className="p-2 rounded-lg bg-[#111827] border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsFacilityModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#111827] hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium transition-colors shadow-sm"
          >
            + Register Facility
          </button>
          <button
            onClick={() => setIsAssignModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-medium shadow-sm transition-colors"
          >
            Assign Inspection
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Facilities"
          value={kpis.totalFacilities}
          subtitle="Registered"
          icon={Building2}
        />
        <KpiCard
          title="Active Duties"
          value={kpis.activeTodayCount}
          subtitle="Today"
          icon={ClipboardList}
        />
        <KpiCard
          title="Completed Inspections"
          value={kpis.completedTotalCount}
          subtitle="Verified"
          icon={CheckCircle2}
        />
        <KpiCard
          title="Active Violations"
          value={kpis.criticalHazardsCount}
          subtitle="Pending action"
          icon={AlertTriangle}
        />
      </div>

      {/* Officer Presence */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-sm font-semibold text-white">
            Officer Presence
          </h3>
          <button
            onClick={() => setActiveTab('officers')}
            className="text-xs text-slate-300 hover:text-white hover:underline font-medium"
          >
            View Officers →
          </button>
        </div>
        <div className="flex items-center space-x-2 text-sm font-medium text-white">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{kpis.onlineOfficersCount} Online</span>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">
            Recent Activity
          </h3>
          <button
            onClick={() => setActiveTab('audit')}
            className="text-xs text-slate-300 hover:text-white hover:underline font-medium"
          >
            View All →
          </button>
        </div>

        <div className="divide-y divide-slate-800/70">
          {filteredActivities.length === 0 ? (
            <p className="text-center py-8 text-xs text-slate-500">
              No recent activity recorded.
            </p>
          ) : (
            filteredActivities.map((log) => (
              <div
                key={log._id}
                className="py-3 first:pt-1 last:pb-1 flex items-center justify-between hover:bg-slate-800/30 px-2 rounded-lg transition-colors"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-slate-100">
                    {formatActivityAction(log.action)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatActivityTarget(log)}
                  </p>
                </div>
                <span className="text-xs text-slate-400 font-mono whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modals */}
      <AssignInspectionModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        onAssignedSuccess={() => fetchOverview()}
      />

      <FacilityModal
        isOpen={isFacilityModalOpen}
        onClose={() => setIsFacilityModalOpen(false)}
        onSuccess={() => fetchOverview()}
      />
    </div>
  );
};
