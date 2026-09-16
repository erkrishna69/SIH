import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { OverviewPage } from './pages/Overview/OverviewPage';
import { InspectionsPage } from './pages/Inspections/InspectionsPage';
import { FacilitiesPage } from './pages/Facilities/FacilitiesPage';
import { ViolationsPage } from './pages/Violations/ViolationsPage';
import { OfficersPage } from './pages/Officers/OfficersPage';
import { AuditPage } from './pages/Audit/AuditPage';
import { CctvPage } from './pages/Cctv/CctvPage';
import { AdminLoginPage } from './pages/Auth/AdminLoginPage';
import { useRealtime, RealtimeEvent } from './hooks/useRealtime';
import { ApiClient } from './services/api.client';
import { Bell } from 'lucide-react';

const VALID_TABS: NavTab[] = ['overview', 'inspections', 'facilities', 'cctv', 'violations', 'officers', 'audit'];

function getInitialTab(): NavTab {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as NavTab;
    if (VALID_TABS.includes(hash)) {
      return hash;
    }
    const saved = localStorage.getItem('nirikshan_admin_active_tab') as NavTab;
    if (VALID_TABS.includes(saved)) {
      return saved;
    }
  }
  return 'overview';
}

export function App() {
  const [token, setToken] = useState<string | null>(ApiClient.getToken());
  const [adminUser, setAdminUser] = useState<any>(() => {
    try {
      const raw = localStorage.getItem('nirikshan_admin_user');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  });

  const [activeTab, setActiveTabState] = useState<NavTab>(getInitialTab);

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      window.location.hash = `#${tab}`;
      localStorage.setItem('nirikshan_admin_active_tab', tab);
    }
  }, []);

  // Listen to browser back/forward buttons and external hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as NavTab;
      if (VALID_TABS.includes(hash)) {
        setActiveTabState(hash);
        localStorage.setItem('nirikshan_admin_active_tab', hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);
  const [liveToast, setLiveToast] = useState<{ title: string; message: string } | null>(null);
  const [urgentAlertsCount, setUrgentAlertsCount] = useState<number>(0);

  // Handle incoming real-time events over WebSocket
  const handleRealtimeEvent = useCallback((event: RealtimeEvent) => {
    if (event.event === 'INSPECTION_CREATED') {
      setLiveToast({
        title: 'DUTY DISPATCHED LIVE',
        message: `Inspection scheduled for ${event.payload?.facilityName || 'Facility'} to ${event.payload?.officerName || 'Officer'}.`,
      });
    } else if (event.event === 'HAZARD_REPORTED') {
      setUrgentAlertsCount((prev) => prev + 1);
      setLiveToast({
        title: 'CRITICAL HAZARD REPORTED',
        message: `${event.payload?.severity} severity violation at ${event.payload?.facilityName}: "${event.payload?.title}".`,
      });
    } else if (event.event === 'OFFICER_PRESENCE') {
      if (event.payload?.connectionStatus === 'ONLINE') {
        setLiveToast({
          title: 'OFFICER TERMINAL ONLINE',
          message: `${event.payload?.name} (${event.payload?.officerId}) connected to live gateway.`,
        });
      }
    }
  }, []);

  const { isConnected } = useRealtime(handleRealtimeEvent);

  // Auto dismiss toast after 5s
  useEffect(() => {
    if (liveToast) {
      const timer = setTimeout(() => setLiveToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [liveToast]);

  const handleLogout = () => {
    ApiClient.clearToken();
    localStorage.removeItem('nirikshan_admin_user');
    setToken(null);
    setAdminUser(null);
  };

  // If unauthenticated, present the Command Center Login Portal
  if (!token) {
    return (
      <AdminLoginPage
        onLoginSuccess={(newToken, officer) => {
          setToken(newToken);
          setAdminUser(officer);
        }}
      />
    );
  }

  // Section title resolution
  const titles: Record<NavTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Executive Command Center',
      subtitle: 'Real-time telemetry, duty dispatch console, and live hazard triage',
    },
    inspections: {
      title: 'Inspection Duties & Scheduling',
      subtitle: 'Master audit ledger, automated geofence verifications, and status tracking',
    },
    facilities: {
      title: 'Facilities Master Registry',
      subtitle: 'Enrolled premises directory with 150m GPS geofencing polygons',
    },
    cctv: {
      title: 'Live CCTV Surveillance',
      subtitle: 'Live Monitoring • 4 Cameras',
    },
    violations: {
      title: 'Safety Hazards & Violations Triage',
      subtitle: 'Reported field infractions requiring remediation and work order tracking',
    },
    officers: {
      title: 'Field Officer Roster',
      subtitle: 'Inspection force directory, regional assignments, and live terminal status',
    },
    audit: {
      title: 'Security & Administrative Audit Trail',
      subtitle: 'Immutable record of dispatches, verifications, and credential mutations',
    },
  };

  return (
    <div className="flex h-screen bg-[#0B0F17] text-slate-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        urgentAlertsCount={urgentAlertsCount}
        onLogout={handleLogout}
        adminName={adminUser?.name || 'DG Sharma'}
        adminId={adminUser?.officerId || 'ADMIN-2026-001'}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <Header
          title={titles[activeTab].title}
          subtitle={titles[activeTab].subtitle}
          isRealtimeConnected={isConnected}
        />

        {/* Live Notification Toast (Clean Minimalist Dual-Tone) */}
        {liveToast && (
          <div className="absolute top-20 right-8 z-50 animate-slideDown max-w-sm">
            <div className="p-4 rounded-xl border border-slate-700 bg-slate-900 text-white shadow-xl flex items-start space-x-3">
              <div className="mt-0.5 flex-shrink-0">
                <Bell className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-black uppercase tracking-wider font-mono">
                  {liveToast.title}
                </p>
                <p className="text-xs mt-0.5 leading-relaxed text-slate-300">
                  {liveToast.message}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Active Page View */}
        <main className="flex-1 overflow-y-auto bg-[#0B0F17]">
          {activeTab === 'overview' && <OverviewPage setActiveTab={setActiveTab} />}
          {activeTab === 'inspections' && <InspectionsPage />}
          {activeTab === 'facilities' && <FacilitiesPage />}
          {activeTab === 'cctv' && <CctvPage />}
          {activeTab === 'violations' && <ViolationsPage />}
          {activeTab === 'officers' && <OfficersPage />}
          {activeTab === 'audit' && <AuditPage />}
        </main>
      </div>
    </div>
  );
}

export default App;
