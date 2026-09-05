import React, { useState, useEffect } from 'react';
import {
  Building2,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ArrowRight,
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

  return (
    <div className="p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Overview
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Operational metrics, quick duty dispatch, and audit activity
          </p>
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
            Register Facility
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

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Facilities"
          value={kpis.totalFacilities}
          subtitle="Enrolled premises"
          icon={Building2}
        />
        <KpiCard
          title="Active Duties Today"
          value={kpis.activeTodayCount}
          subtitle="Scheduled & In progress"
          icon={ClipboardList}
        />
        <KpiCard
          title="Completed Audits"
          value={kpis.completedTotalCount}
          subtitle="Verified on site"
          icon={CheckCircle2}
        />
        <KpiCard
          title="Critical Hazards"
          value={kpis.criticalHazardsCount}
          subtitle="Remediation pending"
          icon={AlertTriangle}
        />
      </div>

      {/* Two Column Layout: Quick Dispatch & Recent Activity Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column */}
        <div className="space-y-5">
          {/* Active Force Status */}
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-white">
                Officer Presence
              </h3>
              <span className="flex items-center space-x-1.5 text-xs text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{kpis.onlineOfficersCount} Online</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Active mobile terminals currently connected to the live gateway.
            </p>
            <button
              onClick={() => setActiveTab('officers')}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <span>View Officer Roster</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Assign Banner */}
          <div className="bg-[#161F30] border border-slate-700/60 text-white rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-1 text-white">
              Surprise Inspection Dispatch
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Directly assign an inspection duty. Geofencing ensures officer presence within 150m.
            </p>
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-lg bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Assign New Duty</span>
            </button>
          </div>
        </div>

        {/* Right Column: Activity Stream */}
        <div className="lg:col-span-2 bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Audit Stream
              </h3>
              <p className="text-xs text-slate-400">
                Recent security logs, duty assignments, and hazard reports
              </p>
            </div>
            <button
              onClick={() => setActiveTab('audit')}
              className="text-xs text-slate-300 hover:text-white hover:underline font-medium"
            >
              View All Logs →
            </button>
          </div>

          <div className="space-y-2.5">
            {(!data?.recentActivity || data.recentActivity.length === 0) ? (
              <p className="text-center py-8 text-xs text-slate-500">
                No recent activity recorded.
              </p>
            ) : (
              data.recentActivity.map((log) => (
                <div
                  key={log._id}
                  className="flex items-start justify-between p-3 rounded-lg bg-[#0B0F17] border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
                        {log.action}
                      </span>
                      <span className="text-xs font-medium text-slate-200">
                        by {log.actorOfficerId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Target: {log.resourceType} {log.details?.facilityName ? `• ${log.details.facilityName}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 whitespace-nowrap">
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
