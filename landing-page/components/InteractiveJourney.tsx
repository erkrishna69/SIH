'use client';

import React, { useState } from 'react';

interface ChecklistItemState {
  id: string;
  title: string;
  category: string;
  status: 'pass' | 'attention' | 'fail';
  weight: number;
}

export default function InteractiveJourney() {
  const [activeStep, setActiveStep] = useState<number>(0);

  // Interactive Checklist State for Stage 3
  const [checklistItems, setChecklistItems] = useState<ChecklistItemState[]>([
    { id: 'c1', title: 'Fire & Emergency Exit Clearance', category: 'FIRE SAFETY', status: 'pass', weight: 10 },
    { id: 'c2', title: 'Perimeter Boundary Lighting & CCTV Angles', category: 'SECURITY', status: 'pass', weight: 10 },
    { id: 'c3', title: 'Clean Drinking Water & Sanitation Filtration', category: 'HEALTH', status: 'pass', weight: 10 },
    { id: 'c4', title: 'First Aid & Medical Isolation Bay Supplies', category: 'MEDICAL', status: 'attention', weight: 10 },
    { id: 'c5', title: 'Physical Presence & Beneficiary Register', category: 'RECORDS', status: 'pass', weight: 10 },
  ]);

  const updateItemStatus = (id: string, newStatus: 'pass' | 'attention' | 'fail') => {
    setChecklistItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  // Calculate live compliance score
  const totalScore = checklistItems.reduce((acc, item) => {
    if (item.status === 'pass') return acc + 20;
    if (item.status === 'attention') return acc + 14;
    return acc + 0;
  }, 0);

  const steps = [
    {
      num: '01',
      title: 'Zero-Trust Authentication',
      subtitle: 'Hardware UUID Binding & Inspector Credentials',
      badge: 'DEVICE SECURITY',
    },
    {
      num: '02',
      title: '150m Geo-Presence Gate',
      subtitle: 'Satellite GPS Radar + Physical QR Verification',
      badge: 'PRESENCE VERIFICATION',
    },
    {
      num: '03',
      title: 'Statutory Inspection Audit',
      subtitle: 'Interactive Standardized Checklist & Dynamic Scoring',
      badge: 'COMPLIANCE AUDIT',
    },
    {
      num: '04',
      title: 'Cryptographic Evidence Package',
      subtitle: 'EXIF Watermark & Immutable SHA-256 Seal',
      badge: 'DATA INTEGRITY',
    },
    {
      num: '05',
      title: 'Central Command & CCTV Oversight',
      subtitle: 'Sub-Second WebSocket Alerts & Live Video Gateway',
      badge: 'REAL-TIME SUPERVISION',
    },
  ];

  return (
    <section id="journey" className="section-pad section-journey">
      <div className="container">
        {/* Section Header */}
        <div className="section-header text-center">
          <div className="eyebrow-label">OPERATIONAL JOURNEY SIMULATOR</div>
          <h2 className="section-title">Experience the Field Inspection Journey</h2>
          <p className="section-subtitle mx-auto">
            Interact with each phase of the NIRIKSHAN pipeline to experience how hardware security, dual-factor presence gates, and live audit telemetry operate in the field.
          </p>
        </div>

        {/* Step Tabs Navigation */}
        <div className="journey-stepper-tabs">
          {steps.map((s, idx) => (
            <button
              key={s.num}
              type="button"
              className={`journey-tab-btn ${activeStep === idx ? 'active' : ''}`}
              onClick={() => setActiveStep(idx)}
            >
              <span className="journey-tab-num font-mono">{s.num}</span>
              <div className="journey-tab-text">
                <span className="journey-tab-title">{s.title}</span>
                <span className="journey-tab-badge font-mono">{s.badge}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Interactive Stage Canvas */}
        <div className="journey-stage-display">
          {/* STAGE 01: ZERO-TRUST AUTHENTICATION */}
          {activeStep === 0 && (
            <div className="journey-panel-grid">
              <div className="journey-controls-col">
                <div className="journey-phase-tag font-mono">PHASE 01 // IDENTITY ACCESS CONTROL</div>
                <h3 className="journey-phase-title">Zero-Trust Officer Login & Device Binding</h3>
                <p className="journey-phase-desc">
                  Prior to accessing any statutory facility audit, field officers authenticate through dual-tier credentials bound directly to their physical device’s hardware fingerprint.
                </p>

                {/* Interactive Credential Card */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">OFFICER CREDENTIAL PROFILE</div>
                  <div className="officer-id-badge">
                    <div className="officer-avatar-box">VM</div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">Insp. Vikram Malhotra</div>
                      <div className="font-mono text-xs text-slate-500">BADGE: DL-IND-9012 · ZONE: SOUTH-EAST DELHI</div>
                    </div>
                  </div>

                  <div className="hardware-binding-box">
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Hardware UUID:</span>
                      <span className="font-mono text-xs text-slate-900 font-semibold">SM-A546E-09b3-44ac</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Security State:</span>
                      <span className="font-mono text-xs text-emerald-600 font-semibold">HARDWARE BOUND & VERIFIED</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Root & Emulator Check:</span>
                      <span className="font-mono text-xs text-emerald-600 font-semibold">PASS (ZERO SPOOFING)</span>
                    </div>
                  </div>

                  <div className="feature-bullet-list">
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Prevents proxy logins and off-site account sharing.</span>
                    </div>
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Short-lived JWT bearer tokens rotated upon each dispatch cycle.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Mobile Screen Frame */}
              <div className="journey-visual-col">
                <div className="journey-phone-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>NIRIKSHAN-CLIENT://AUTH</span>
                    <span className="text-emerald-500">SECURE 256-BIT</span>
                  </div>
                  <img
                    src="/app-screen-1-login.png"
                    alt="Officer Login Screen"
                    className="journey-phone-img"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STAGE 02: 150M GEO-PRESENCE GATE */}
          {activeStep === 1 && (
            <div className="journey-panel-grid">
              <div className="journey-controls-col">
                <div className="journey-phase-tag font-mono">PHASE 02 // PHYSICAL PRESENCE GATE</div>
                <h3 className="journey-phase-title">Dual-Factor Geo-Presence & QR Lock</h3>
                <p className="journey-phase-desc">
                  Checklist data cannot be unlocked remotely. The officer must enter the 150m Euclidean boundary and physically scan the facility-mounted QR challenge token.
                </p>

                {/* Radar Simulation Card */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">LIVE PROXIMITY TELEMETRY</div>

                  <div className="radar-mini-monitor">
                    <div className="radar-concentric-circles" />
                    <div className="radar-sweep-mini" />
                    <div className="radar-facility-center">
                      <span className="font-mono text-xs font-bold text-blue-600">MOSJE-001</span>
                    </div>
                    <div className="radar-officer-ping">
                      <span className="ping-beacon" />
                    </div>
                  </div>

                  <div className="radar-readout-rows">
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Euclidean Distance:</span>
                      <span className="font-mono text-xs text-emerald-600 font-bold">14.2 meters (Within 150m)</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Premises QR Verification:</span>
                      <span className="font-mono text-xs text-emerald-600 font-bold">NIRIKSHAN:MOSJE-001 [MATCH]</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Gate Unlock Status:</span>
                      <span className="font-mono text-xs text-emerald-600 font-bold">AUDIT UNLOCKED</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Mobile Screen Frame */}
              <div className="journey-visual-col">
                <div className="journey-phone-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>NIRIKSHAN-CLIENT://DISPATCH</span>
                    <span className="text-emerald-500">GEOFENCE LOCKED</span>
                  </div>
                  <img
                    src="/app-screen-2-dashboard.png"
                    alt="Officer Duty Dashboard"
                    className="journey-phone-img"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STAGE 03: LIVE STATUTORY AUDIT CHECKLIST */}
          {activeStep === 2 && (
            <div className="journey-panel-grid">
              <div className="journey-controls-col">
                <div className="journey-phase-tag font-mono">PHASE 03 // STATUTORY AUDIT</div>
                <h3 className="journey-phase-title">Standardized Inspection & Real-Time Scoring</h3>
                <p className="journey-phase-desc">
                  Try it yourself: click the status buttons below to simulate on-site compliance scoring. The compliance score dial recalculates deterministically on-device!
                </p>

                {/* Interactive Checklist Sandbox */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">
                    INTERACTIVE STATUTORY CHECKLIST (CLICK TO EVALUATE)
                  </div>

                  <div className="live-score-display">
                    <div className="score-big-dial font-mono">
                      <span className="score-val">{totalScore}</span>
                      <span className="score-base">/ 100</span>
                    </div>
                    <div className="score-label-group">
                      <div className="score-eval font-semibold text-slate-900">
                        {totalScore >= 90
                          ? 'STATUTORY COMPLIANT PASS'
                          : totalScore >= 70
                          ? 'CONDITIONAL PASS (REMARKS)'
                          : 'STATUTORY NON-COMPLIANCE'}
                      </div>
                      <div className="score-note text-xs text-slate-500">
                        Weighted algorithm running deterministically on-device without internet.
                      </div>
                    </div>
                  </div>

                  {/* Interactive items */}
                  <div className="interactive-items-list">
                    {checklistItems.map((item) => (
                      <div key={item.id} className="interactive-item-row">
                        <div className="item-text">
                          <span className="item-cat font-mono text-xs text-slate-400">{item.category}</span>
                          <span className="item-name text-xs font-semibold text-slate-800">{item.title}</span>
                        </div>
                        <div className="item-btn-group">
                          <button
                            type="button"
                            className={`eval-pill-btn pass ${item.status === 'pass' ? 'active' : ''}`}
                            onClick={() => updateItemStatus(item.id, 'pass')}
                          >
                            Pass
                          </button>
                          <button
                            type="button"
                            className={`eval-pill-btn warn ${item.status === 'attention' ? 'active' : ''}`}
                            onClick={() => updateItemStatus(item.id, 'attention')}
                          >
                            Attn
                          </button>
                          <button
                            type="button"
                            className={`eval-pill-btn fail ${item.status === 'fail' ? 'active' : ''}`}
                            onClick={() => updateItemStatus(item.id, 'fail')}
                          >
                            Fail
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Visual Mobile Screen Frame */}
              <div className="journey-visual-col">
                <div className="journey-phone-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>NIRIKSHAN-CLIENT://AUDIT</span>
                    <span className="text-emerald-500">SCORE: {totalScore}/100</span>
                  </div>
                  <img
                    src="/app-screen-3-audit.png"
                    alt="Statutory Audit Checklist"
                    className="journey-phone-img"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STAGE 04: CRYPTOGRAPHIC EVIDENCE SEAL */}
          {activeStep === 3 && (
            <div className="journey-panel-grid">
              <div className="journey-controls-col">
                <div className="journey-phase-tag font-mono">PHASE 04 // EVIDENCE INTEGRITY</div>
                <h3 className="journey-phase-title">Geo-Verified Audit Report & Cryptographic Seal</h3>
                <p className="journey-phase-desc">
                  Upon completion, the entire audit bundle—checklist responses, GPS telemetry, and watermarked photographs—is sealed with an immutable cryptographic hash.
                </p>

                {/* Cryptographic Package Card */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">AUDIT INTEGRITY MANIFEST</div>

                  <div className="manifest-seal-box">
                    <div className="seal-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">SHA-256 DIGITAL SEAL VERIFIED</div>
                      <div className="font-mono text-xs text-slate-500">Hash: 8f2a4b8c9d1e2f3a...c041f9e8d7c6</div>
                    </div>
                  </div>

                  <div className="manifest-specs">
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Physical Coordinates:</span>
                      <span className="font-mono text-xs text-slate-900 font-semibold">28.55775° N, 77.37453° E (Altitude 218m)</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Network Time Synchronization:</span>
                      <span className="font-mono text-xs text-slate-900 font-semibold">UTC 08:35:12 (NTP Confirmed)</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Watermark Certification:</span>
                      <span className="font-mono text-xs text-emerald-600 font-semibold">IMMUTABLE EXIF METADATA EMBEDDED</span>
                    </div>
                  </div>

                  <div className="feature-bullet-list">
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Zero-meter presence certification hardcoded into audit document.</span>
                    </div>
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Synced immediately to central MongoDB Atlas and encrypted cloud vault.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Mobile Screen Frame */}
              <div className="journey-visual-col">
                <div className="journey-phone-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>NIRIKSHAN-CLIENT://SUMMARY</span>
                    <span className="text-emerald-500">SEALED & SENT</span>
                  </div>
                  <img
                    src="/app-screen-4-report.png"
                    alt="Inspection Report Summary"
                    className="journey-phone-img"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STAGE 05: CENTRAL HQ COMMAND & LIVE SURVEILLANCE */}
          {activeStep === 4 && (
            <div className="journey-panel-grid">
              <div className="journey-controls-col">
                <div className="journey-phase-tag font-mono">PHASE 05 // REAL-TIME SUPERVISION</div>
                <h3 className="journey-phase-title">Central Ministry Portal & CCTV Video Stream</h3>
                <p className="journey-phase-desc">
                  Zonal supervisors monitor field officers across all districts via WebSockets live alerts and integrated WebRTC CCTV surveillance cameras.
                </p>

                {/* Live Surveillance Monitor */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">CENTRAL OVERSIGHT TELEMETRY</div>

                  <div className="hq-metrics-strip">
                    <div className="hq-metric">
                      <span className="font-mono text-xs text-slate-400">ACTIVE MISSIONS</span>
                      <span className="font-mono text-lg font-bold text-slate-900">142</span>
                    </div>
                    <div className="hq-metric">
                      <span className="font-mono text-xs text-slate-400">COMPLIANCE PASS</span>
                      <span className="font-mono text-lg font-bold text-emerald-600">96.4%</span>
                    </div>
                    <div className="hq-metric">
                      <span className="font-mono text-xs text-slate-400">FLAGGED VIOLATIONS</span>
                      <span className="font-mono text-lg font-bold text-amber-600">5</span>
                    </div>
                  </div>

                  <div className="realtime-alert-box">
                    <div className="alert-ping-dot" />
                    <div>
                      <div className="font-semibold text-xs text-slate-900">
                        INSTANT NOTIFICATION DISPATCHED
                      </div>
                      <div className="text-xs text-slate-600">
                        High-risk fire exit obstruction at MOSJE-001 routed to District Supervisor for escalation.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual CCTV Feed Player */}
              <div className="journey-visual-col">
                <div className="journey-cctv-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>HQ-SURVEILLANCE://MOSJE-001</span>
                    <span className="text-red-500 font-bold">● REC LIVE</span>
                  </div>
                  <video
                    src="/videos/cam1.webm"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="journey-video"
                  />
                  <div className="journey-video-overlay font-mono text-xs">
                    <span>CAM 01 · FACILITY ENTRANCE</span>
                    <span className="text-emerald-400">30 FPS · 1080p</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
