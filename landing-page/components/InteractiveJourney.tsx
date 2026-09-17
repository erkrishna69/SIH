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
    { id: 'c1', title: 'Emergency fire exit clear & unlocked', category: 'FIRE SAFETY', status: 'pass', weight: 10 },
    { id: 'c2', title: 'Perimeter boundary lights & security cameras', category: 'SECURITY', status: 'pass', weight: 10 },
    { id: 'c3', title: 'Clean drinking water & working toilets', category: 'HEALTH & HYGIENE', status: 'pass', weight: 10 },
    { id: 'c4', title: 'First aid medical supplies fully stocked', category: 'MEDICAL CARE', status: 'attention', weight: 10 },
    { id: 'c5', title: 'Daily attendance register physically verified', category: 'RECORDS', status: 'pass', weight: 10 },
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
      title: 'Verified Officer Login',
      subtitle: 'Only the assigned officer on their verified phone can log in',
      badge: 'NO FAKE ACCOUNTS',
    },
    {
      num: '02',
      title: '150m Location Lock & QR',
      subtitle: 'Proving physical presence on site before opening the checklist',
      badge: 'MUST BE ON SITE',
    },
    {
      num: '03',
      title: 'One-Tap Checklist',
      subtitle: 'Tap Pass, Attention, or Fail — try clicking below!',
      badge: 'TRY IT YOURSELF',
    },
    {
      num: '04',
      title: 'Tamper-Proof Photos',
      subtitle: 'Photos stamped with real-time GPS coordinates and time',
      badge: 'NO FAKE PHOTOS',
    },
    {
      num: '05',
      title: 'Instant HQ Report',
      subtitle: 'Headquarters gets results in seconds with live safety alerts',
      badge: 'ZERO DELAY',
    },
  ];

  return (
    <section id="journey" className="section-pad section-journey">
      <div className="container">
        {/* Section Header */}
        <div className="section-header text-center">
          <div className="eyebrow-label">INTERACTIVE FIELD SIMULATOR</div>
          <h2 className="section-title">See How an Inspection Works in Real Life</h2>
          <p className="section-subtitle mx-auto">
            Click through the 5 steps below to experience how NIRIKSHAN prevents fake inspections and keeps facilities safe.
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
                <div className="journey-phase-tag font-mono">STEP 01 // IDENTITY VERIFICATION</div>
                <h3 className="journey-phase-title">Only the Real Officer Can Log In</h3>
                
                {/* Plain English Box */}
                <div className="plain-english-callout">
                  <strong>💡 In Plain English:</strong> No password sharing or sending an assistant. The NIRIKSHAN app is locked to the officer’s specific government phone. If anyone tries to log in on another phone, access is permanently blocked.
                </div>

                {/* Interactive Credential Card */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">OFFICER CREDENTIAL PROFILE</div>
                  <div className="officer-id-badge">
                    <div className="officer-avatar-box">VM</div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">Insp. Vikram Malhotra</div>
                      <div className="font-mono text-xs text-slate-500">GOVT. ID: DL-IND-9012 · ZONE: SOUTH-EAST DELHI</div>
                    </div>
                  </div>

                  <div className="hardware-binding-box">
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Registered Phone:</span>
                      <span className="font-mono text-xs text-slate-900 font-semibold">Samsung Galaxy A54 (#09B3)</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Device Security Status:</span>
                      <span className="font-mono text-xs text-emerald-600 font-semibold">VERIFIED GOVERNMENT PHONE</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Fake GPS / Emulator Check:</span>
                      <span className="font-mono text-xs text-emerald-600 font-semibold">PASSED (ZERO CHEATING DETECTED)</span>
                    </div>
                  </div>

                  <div className="feature-bullet-list">
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Stops inspectors from sharing passwords with friends or proxies.</span>
                    </div>
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Every login records the exact time, device serial, and satellite position.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Mobile Screen Frame */}
              <div className="journey-visual-col">
                <div className="journey-phone-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>NIRIKSHAN-APP://LOGIN</span>
                    <span className="text-emerald-500">SECURE LOGIN</span>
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
                <div className="journey-phase-tag font-mono">STEP 02 // LOCATION VERIFICATION</div>
                <h3 className="journey-phase-title">Proving You Are Really on Site</h3>

                {/* Plain English Box */}
                <div className="plain-english-callout">
                  <strong>💡 In Plain English:</strong> You cannot submit an inspection from your home or a coffee shop. The app requires being within 150 meters of the building via satellite GPS, AND physically scanning the unique QR code printed on the facility wall.
                </div>

                {/* Radar Simulation Card */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">LIVE ON-SITE DISTANCE MONITOR</div>

                  <div className="radar-mini-monitor">
                    <div className="radar-concentric-circles" />
                    <div className="radar-sweep-mini" />
                    <div className="radar-facility-center">
                      <span className="font-mono text-xs font-bold text-blue-600">DELHI FACILITY</span>
                    </div>
                    <div className="radar-officer-ping">
                      <span className="ping-beacon" />
                    </div>
                  </div>

                  <div className="radar-readout-rows">
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Distance from building:</span>
                      <span className="font-mono text-xs text-emerald-600 font-bold">14.2 meters (Inside 150m boundary)</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Wall QR Code Scan:</span>
                      <span className="font-mono text-xs text-emerald-600 font-bold">MATCH CONFIRMED ON-SITE</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Inspection Status:</span>
                      <span className="font-mono text-xs text-emerald-600 font-bold">UNLOCKED FOR AUDIT</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Mobile Screen Frame */}
              <div className="journey-visual-col">
                <div className="journey-phone-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>NIRIKSHAN-APP://LOCATION</span>
                    <span className="text-emerald-500">14M FROM SITE</span>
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
                <div className="journey-phase-tag font-mono">STEP 03 // DIGITAL CHECKLIST</div>
                <h3 className="journey-phase-title">Easy One-Tap Evaluation & Instant Scoring</h3>

                {/* Plain English Box */}
                <div className="plain-english-callout">
                  <strong>💡 In Plain English:</strong> No more lost papers or messy handwriting. The officer simply taps Pass, Needs Attention, or Fail. The compliance score calculates automatically on the phone, even with zero internet!
                </div>

                {/* Interactive Checklist Sandbox */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">
                    👇 TRY IT YOURSELF: CLICK PASS / ATTN / FAIL TO CHANGE THE SCORE
                  </div>

                  <div className="live-score-display">
                    <div className="score-big-dial font-mono">
                      <span className="score-val">{totalScore}</span>
                      <span className="score-base">/ 100</span>
                    </div>
                    <div className="score-label-group">
                      <div className="score-eval font-semibold text-slate-900">
                        {totalScore >= 90
                          ? '✅ OFFICIAL PASS (FACILITY APPROVED)'
                          : totalScore >= 70
                          ? '⚠️ CONDITIONAL PASS (NEEDS MINOR REPAIRS)'
                          : '❌ FAILED (SAFETY HAZARDS FOUND)'}
                      </div>
                      <div className="score-note text-xs text-slate-500">
                        Score updates instantly on-device without requiring internet.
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
                    <span>NIRIKSHAN-APP://CHECKLIST</span>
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
                <div className="journey-phase-tag font-mono">STEP 04 // EVIDENCE INTEGRITY</div>
                <h3 className="journey-phase-title">Tamper-Proof Photos Stamped with GPS & Time</h3>

                {/* Plain English Box */}
                <div className="plain-english-callout">
                  <strong>💡 In Plain English:</strong> Photos cannot be faked or swapped. The app does not allow selecting photos from the phone’s gallery or downloading them from WhatsApp. Photos must be taken live on site, where they are permanently stamped with the exact date, time, and coordinates.
                </div>

                {/* Cryptographic Package Card */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">DIGITAL REPORT INTEGRITY CERTIFICATE</div>

                  <div className="manifest-seal-box">
                    <div className="seal-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">DIGITAL TAMPER-PROOF LOCK APPLIED</div>
                      <div className="font-mono text-xs text-slate-500">The report cannot be modified by anyone after submission.</div>
                    </div>
                  </div>

                  <div className="manifest-specs">
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Exact GPS Coordinates:</span>
                      <span className="font-mono text-xs text-slate-900 font-semibold">28.55775° N, 77.37453° E (Delhi)</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Official Timestamp:</span>
                      <span className="font-mono text-xs text-slate-900 font-semibold">14:15:08 IST (Satellite Synchronized)</span>
                    </div>
                    <div className="binding-row">
                      <span className="font-mono text-xs text-slate-500">Photo Stamping:</span>
                      <span className="font-mono text-xs text-emerald-600 font-semibold">HARD-STAMPED DIRECTLY ON IMAGE</span>
                    </div>
                  </div>

                  <div className="feature-bullet-list">
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Guarantees photos were taken inside the facility, not downloaded online.</span>
                    </div>
                    <div className="f-bullet">
                      <span className="bullet-check">✓</span>
                      <span>Stored in secure government cloud vaults with encrypted backups.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Mobile Screen Frame */}
              <div className="journey-visual-col">
                <div className="journey-phone-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>NIRIKSHAN-APP://REPORT</span>
                    <span className="text-emerald-500">TAMPER-PROOF</span>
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
                <div className="journey-phase-tag font-mono">STEP 05 // INSTANT SUPERVISION</div>
                <h3 className="journey-phase-title">Supervisors Get Results in Seconds</h3>

                {/* Plain English Box */}
                <div className="plain-english-callout">
                  <strong>💡 In Plain English:</strong> No more waiting 2 to 3 weeks for paper dossiers. Higher officials see results instantly on their computer screens. If an inspector flags a dangerous hazard like a blocked fire exit, supervisors receive an immediate red-flag alert.
                </div>

                {/* Live Surveillance Monitor */}
                <div className="interactive-card">
                  <div className="card-top-label font-mono">HEADQUARTERS LIVE MONITOR</div>

                  <div className="hq-metrics-strip">
                    <div className="hq-metric">
                      <span className="font-mono text-xs text-slate-400">TODAY'S VISITS</span>
                      <span className="font-mono text-lg font-bold text-slate-900">142</span>
                    </div>
                    <div className="hq-metric">
                      <span className="font-mono text-xs text-slate-400">PASSED SAFETY</span>
                      <span className="font-mono text-lg font-bold text-emerald-600">96.4%</span>
                    </div>
                    <div className="hq-metric">
                      <span className="font-mono text-xs text-slate-400">SAFETY ALERTS</span>
                      <span className="font-mono text-lg font-bold text-amber-600">5</span>
                    </div>
                  </div>

                  <div className="realtime-alert-box">
                    <div className="alert-ping-dot" />
                    <div>
                      <div className="font-semibold text-xs text-slate-900">
                        INSTANT RED-FLAG ALERT DISPATCHED
                      </div>
                      <div className="text-xs text-slate-600">
                        Corridor lighting issue at South-East Delhi Center automatically routed to District Officer for immediate repair.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual CCTV Feed Player */}
              <div className="journey-visual-col">
                <div className="journey-cctv-frame">
                  <div className="journey-phone-bar font-mono text-xs">
                    <span>HEADQUARTERS-VIEW://DELHI-001</span>
                    <span className="text-red-500 font-bold">● LIVE VIDEO</span>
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
                    <span>CAMERA 1 · MAIN ENTRANCE</span>
                    <span className="text-emerald-400">HD 1080p · LIVE</span>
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

