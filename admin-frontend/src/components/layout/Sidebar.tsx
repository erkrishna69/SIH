import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Building2,
  AlertTriangle,
  Users,
  ShieldCheck,
  LogOut,
  Video,
} from 'lucide-react';

export type NavTab = 'overview' | 'inspections' | 'facilities' | 'cctv' | 'violations' | 'officers' | 'audit';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  urgentAlertsCount?: number;
  onLogout?: () => void;
  adminName?: string;
  adminId?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  urgentAlertsCount = 0,
  onLogout,
  adminName = 'DG Sharma',
  adminId = 'ADMIN-2026-001',
}) => {
  const navItems: { id: NavTab; label: string; icon: any; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inspections', label: 'Inspections', icon: ClipboardList },
    { id: 'facilities', label: 'Facilities', icon: Building2 },
    { id: 'cctv', label: 'Live CCTV', icon: Video },
    {
      id: 'violations',
      label: 'Violations',
      icon: AlertTriangle,
      count: urgentAlertsCount > 0 ? urgentAlertsCount : undefined,
    },
    { id: 'officers', label: 'Officers', icon: Users },
    { id: 'audit', label: 'Audit Trail', icon: ShieldCheck },
  ];

  return (
    <aside className="w-60 bg-[#111827] border-r border-slate-800 flex flex-col justify-between flex-shrink-0 min-h-screen">
      <div>
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-slate-950 font-bold text-sm">
            N
          </div>
          <div>
            <h1 className="font-bold text-sm text-white leading-tight">
              Nirikshan
            </h1>
            <p className="text-xs text-slate-400">
              Admin Portal
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-slate-950 font-semibold shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 text-xs font-semibold rounded-full ${
                      isActive ? 'bg-slate-950 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Admin Identity & Footer */}
      <div className="p-4 border-t border-slate-800 bg-[#0E1522]">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-white flex items-center justify-center text-xs font-medium">
              DG
            </div>
            <div>
              <p className="text-xs font-medium text-slate-200 truncate max-w-[90px]">
                {adminName}
              </p>
              <p className="text-xs text-slate-500">
                {adminId}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" title="Active Master Admin" />
            {onLogout && (
              <button
                onClick={onLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
