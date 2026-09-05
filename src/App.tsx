import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import './App.css';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { useRealtime, RealtimeEvent } from './hooks/useRealtime';
import { ApiClient } from './services/api.client';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoadingSkeleton } from './components/ui/LoadingSkeleton';
import { Bell, X } from 'lucide-react';

// Lazy-loaded pages for code splitting
const OverviewPage = lazy(() => import('./pages/Overview/OverviewPage').then(m => ({ default: m.OverviewPage })));
const InspectionsPage = lazy(() => import('./pages/Inspections/InspectionsPage').then(m => ({ default: m.InspectionsPage })));
const FacilitiesPage = lazy(() => import('./pages/Facilities/FacilitiesPage').then(m => ({ default: m.FacilitiesPage })));
const ViolationsPage = lazy(() => import('./pages/Violations/ViolationsPage').then(m => ({ default: m.ViolationsPage })));
const OfficersPage = lazy(() => import('./pages/Officers/OfficersPage').then(m => ({ default: m.OfficersPage })));
const AuditPage = lazy(() => import('./pages/Audit/AuditPage').then(m => ({ default: m.AuditPage })));
const AdminLoginPage = lazy(() => import('./pages/Auth/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));

/** Loading fallback for lazy pages */
const PageLoader: React.FC = () => (
  <div className="p-8 max-w-7xl mx-auto space-y-6 animate-fade-in">
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className="skeleton h-6 w-48 rounded" />
        <div className="skeleton h-3 w-72 rounded" />
      </div>
      <div className="flex space-x-2">
        <div className="skeleton h-9 w-9 rounded-lg" />
        <div className="skeleton h-9 w-32 rounded-lg" />
      </div>
    </div>
    <LoadingSkeleton type="kpi" />
    <LoadingSkeleton type="table" rows={5} />
  </div>
);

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

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [liveToast, setLiveToast] = useState<{ title: string; message: string; variant: 'info' | 'danger' | 'success' } | null>(null);
  const [urgentAlertsCount, setUrgentAlertsCount] = useState<number>(0);

  // Listen for 401 auth failures from api.client
  useEffect(() => {
    const unsubscribe = ApiClient.onAuthFailure(() => {
      setToken(null);
      setAdminUser(null);
      localStorage.removeItem('nirikshan_admin_user');
    });
    return unsubscribe;
  }, []);

  // Handle incoming real-time events
  const handleRealtimeEvent = useCallback((event: RealtimeEvent) => {
    if (event.event === 'INSPECTION_CREATED') {
      setLiveToast({
        title: 'Duty Dispatched',
        message: `Inspection scheduled for ${event.payload?.facilityName || 'Facility'} → ${event.payload?.officerName || 'Officer'}.`,
        variant: 'info',
      });
    } else if (event.event === 'HAZARD_REPORTED') {
      setUrgentAlertsCount((prev) => prev + 1);
      setLiveToast({
        title: 'Critical Hazard',
        message: `${event.payload?.severity} violation at ${event.payload?.facilityName}: "${event.payload?.title}".`,
        variant: 'danger',
      });
    } else if (event.event === 'OFFICER_PRESENCE') {
      if (event.payload?.connectionStatus === 'ONLINE') {
        setLiveToast({
          title: 'Officer Online',
          message: `${event.payload?.name} (${event.payload?.officerId}) connected.`,
          variant: 'success',
        });
      }
    }
  }, []);

  const { connectionState } = useRealtime(handleRealtimeEvent);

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

  // Unauthenticated → Login
  if (!token) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-n-bg" />}>
        <AdminLoginPage
          onLoginSuccess={(newToken, officer) => {
            setToken(newToken);
            setAdminUser(officer);
          }}
        />
      </Suspense>
    );
  }

  // Section metadata
  const titles: Record<NavTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Executive Command Center',
      subtitle: 'Real-time telemetry, duty dispatch, and live hazard triage',
    },
    inspections: {
      title: 'Inspection Duties & Scheduling',
      subtitle: 'Audit ledger, geofence verifications, and status tracking',
    },
    facilities: {
      title: 'Facilities Master Registry',
      subtitle: 'Enrolled premises with 150m GPS geofencing',
    },
    violations: {
      title: 'Safety Hazards & Violations',
      subtitle: 'Field infractions, remediation, and work order tracking',
    },
    officers: {
      title: 'Field Officer Roster',
      subtitle: 'Directory, assignments, and live terminal status',
    },
    audit: {
      title: 'Security Audit Trail',
      subtitle: 'Immutable record of dispatches and credential mutations',
    },
  };

  const toastVariantStyles = {
    info: 'border-blue-500/20 bg-blue-500/5',
    danger: 'border-red-500/20 bg-red-500/5',
    success: 'border-emerald-500/20 bg-emerald-500/5',
  };

  const toastIconColors = {
    info: 'text-blue-400',
    danger: 'text-red-400',
    success: 'text-emerald-400',
  };

  return (
    <div className="flex h-screen bg-n-bg text-n-text-primary overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        urgentAlertsCount={urgentAlertsCount}
        onLogout={handleLogout}
        adminName={adminUser?.name || 'DG Sharma'}
        adminId={adminUser?.officerId || 'ADMIN-2026-001'}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <Header
          title={titles[activeTab].title}
          subtitle={titles[activeTab].subtitle}
          connectionState={connectionState}
        />

        {/* Toast Notification */}
        {liveToast && (
          <div className="absolute top-[72px] right-6 z-50 animate-slide-down max-w-sm">
            <div className={`p-4 rounded-xl border glass ${toastVariantStyles[liveToast.variant]} shadow-modal flex items-start space-x-3`}>
              <div className={`mt-0.5 flex-shrink-0 ${toastIconColors[liveToast.variant]}`}>
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-n-text-primary">
                  {liveToast.title}
                </p>
                <p className="text-xs mt-0.5 leading-relaxed text-n-text-secondary">
                  {liveToast.message}
                </p>
              </div>
              <button
                onClick={() => setLiveToast(null)}
                className="text-n-text-muted hover:text-n-text-primary transition-colors flex-shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-n-bg">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              {activeTab === 'overview' && <OverviewPage setActiveTab={setActiveTab} />}
              {activeTab === 'inspections' && <InspectionsPage />}
              {activeTab === 'facilities' && <FacilitiesPage />}
              {activeTab === 'violations' && <ViolationsPage />}
              {activeTab === 'officers' && <OfficersPage />}
              {activeTab === 'audit' && <AuditPage />}
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default App;
