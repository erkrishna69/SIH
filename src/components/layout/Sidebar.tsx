import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Building2,
  AlertTriangle,
  Users,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from 'lucide-react';

export type NavTab = 'overview' | 'inspections' | 'facilities' | 'violations' | 'officers' | 'audit';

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
    {
      id: 'violations',
      label: 'Violations',
      icon: AlertTriangle,
      count: urgentAlertsCount > 0 ? urgentAlertsCount : undefined,
    },
    { id: 'officers', label: 'Officers', icon: Users },
    { id: 'audit', label: 'Audit Trail', icon: ShieldCheck },
  ];

  const initials = adminName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="w-60 bg-n-surface border-r border-n-border flex flex-col justify-between flex-shrink-0 min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-n-border">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-glow-accent">
              N
            </div>
            <div>
              <h1 className="font-bold text-sm text-n-text-primary leading-tight tracking-tight">
                Nirikshan
              </h1>
              <p className="text-2xs text-n-text-muted font-medium">
                Command Center
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-0.5" role="navigation" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group cursor-pointer ${
                  isActive
                    ? 'bg-n-accent/10 text-blue-400'
                    : 'text-n-text-secondary hover:bg-n-elevated hover:text-n-text-primary'
                }`}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[60%] bg-blue-500 rounded-r-full" />
                )}

                <div className="flex items-center space-x-3">
                  <Icon
                    className={`w-[18px] h-[18px] transition-colors duration-200 ${
                      isActive ? 'text-blue-400' : 'text-n-text-muted group-hover:text-n-text-secondary'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.count !== undefined ? (
                  <span className="min-w-[20px] h-5 flex items-center justify-center px-1.5 text-2xs font-bold rounded-full bg-red-500/15 text-red-400 border border-red-500/20 animate-pulse-glow">
                    {item.count}
                  </span>
                ) : isActive ? (
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400/50" />
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Admin Footer */}
      <div className="p-4 border-t border-n-border bg-n-bg/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 border border-n-border text-white flex items-center justify-center text-2xs font-semibold">
                {initials}
              </div>
              {/* Online indicator */}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-n-surface status-dot-pulse" />
            </div>
            <div>
              <p className="text-xs font-medium text-n-text-primary truncate max-w-[100px]">
                {adminName}
              </p>
              <p className="text-2xs text-n-text-muted font-mono">
                {adminId}
              </p>
            </div>
          </div>

          <div className="flex items-center">
            {onLogout && (
              <button
                onClick={onLogout}
                className="p-1.5 rounded-lg text-n-text-muted hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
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
