import React, { useState, useEffect } from 'react';
import {
  Building2,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ArrowRight,
  RefreshCw,
  Users,
} from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { OverviewKpiData } from '../../types/admin.types';
import { KpiCard } from '../../components/ui/KpiCard';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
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
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="text-lg font-bold text-n-text-primary">
            Overview
          </h2>
          <p className="text-xs text-n-text-muted mt-0.5">
            Operational metrics, quick duty dispatch, and audit activity
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => fetchOverview()}
            className="btn-secondary p-2 cursor-pointer"
            title="Refresh"
            aria-label="Refresh overview"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsFacilityModalOpen(true)}
            className="btn-secondary text-xs px-3.5 py-2 cursor-pointer"
          >
            Register Facility
          </button>
          <button
            onClick={() => setIsAssignModalOpen(true)}
            className="btn-primary text-xs px-3.5 py-2 inline-flex items-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Inspection</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {isLoading ? (
        <LoadingSkeleton type="kpi" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="animate-fade-in-up stagger-1">
            <KpiCard
              title="Total Facilities"
              value={kpis.totalFacilities}
              subtitle="Enrolled premises"
              icon={Building2}
              variant="primary"
            />
          </div>
          <div className="animate-fade-in-up stagger-2">
            <KpiCard
              title="Active Duties Today"
              value={kpis.activeTodayCount}
              subtitle="Scheduled & In progress"
              icon={ClipboardList}
              variant="warning"
            />
          </div>
          <div className="animate-fade-in-up stagger-3">
            <KpiCard
              title="Completed Audits"
              value={kpis.completedTotalCount}
              subtitle="Verified on site"
              icon={CheckCircle2}
              variant="success"
            />
          </div>
          <div className="animate-fade-in-up stagger-4">
            <KpiCard
              title="Critical Hazards"
              value={kpis.criticalHazardsCount}
              subtitle="Remediation pending"
              icon={AlertTriangle}
              variant="danger"
            />
          </div>
        </div>
      )}

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-fade-in">
        {/* Left Column */}
        <div className="space-y-5">
          {/* Officer Presence */}
          <div className="bg-n-card border border-n-border rounded-xl p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Users className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-n-text-primary">
                  Officer Presence
                </h3>
              </div>
              <span className="flex items-center space-x-1.5 text-xs text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 status-dot-pulse" />
                <span>{kpis.onlineOfficersCount} Online</span>
              </span>
            </div>
            <p className="text-xs text-n-text-muted leading-relaxed mb-4">
              Active mobile terminals connected to the live gateway.
            </p>
            <button
              onClick={() => setActiveTab('officers')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-n-elevated border border-n-border text-xs font-medium text-n-text-secondary hover:bg-n-border-hover hover:text-n-text-primary transition-all duration-200 cursor-pointer"
            >
              <span>View Officer Roster</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Dispatch */}
          <div className="bg-gradient-to-br from-n-card to-n-elevated border border-n-border rounded-xl p-5 shadow-card">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-blue-400" />
              </div>
              <h3 className="text-sm font-semibold text-n-text-primary">
                Surprise Inspection
              </h3>
            </div>
            <p className="text-xs text-n-text-muted leading-relaxed mb-4">
              Directly assign an inspection duty. Geofencing ensures officer presence within 150m.
            </p>
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="w-full btn-primary text-xs py-2.5 flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Assign New Duty</span>
            </button>
          </div>
        </div>

        {/* Right Column: Activity Stream */}
        <div className="lg:col-span-2 bg-n-card border border-n-border rounded-xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-n-text-primary">
                Audit Stream
              </h3>
              <p className="text-2xs text-n-text-muted mt-0.5">
                Recent security logs, duty assignments, and hazard reports
              </p>
            </div>
            <button
              onClick={() => setActiveTab('audit')}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="space-y-2">
            {(!data?.recentActivity || data.recentActivity.length === 0) ? (
              <p className="text-center py-8 text-xs text-n-text-dim">
                No recent activity recorded.
              </p>
            ) : (
              data.recentActivity.map((log, idx) => (
                <div
                  key={log._id}
                  className="flex items-start justify-between p-3 rounded-lg bg-n-surface border border-n-border/60 hover:border-n-border-hover transition-colors duration-150 animate-fade-in"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded text-2xs font-semibold bg-n-elevated text-n-text-secondary border border-n-border">
                        {log.action}
                      </span>
                      <span className="text-xs font-medium text-n-text-secondary">
                        by <span className="font-mono text-n-text-primary">{log.actorOfficerId}</span>
                      </span>
                    </div>
                    <p className="text-2xs text-n-text-muted truncate">
                      {log.resourceType}
                      {log.details?.facilityName ? ` • ${log.details.facilityName}` : ''}
                    </p>
                  </div>
                  <span className="text-2xs text-n-text-dim whitespace-nowrap ml-3 flex-shrink-0 tabular-nums">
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
