'use client';

import React, { useState, useEffect } from 'react';

type ConsoleTab = 'audit' | 'cctv' | 'radar';

export default function HeroPreview() {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('audit');
  const [selectedCam, setSelectedCam] = useState<string>('/videos/cam1.webm');
  const [currentTime, setCurrentTime] = useState<string>('14:15:08');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hero-preview-container">
      {/* Console Frame */}
      <div className="console-window">
        {/* Top Header & Tab Controls */}
        <div className="console-header">
          <div className="console-controls">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>

          {/* Interactive Mode Tabs */}
          <div className="console-mode-tabs">
            <button
              type="button"
              className={`console-tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
              onClick={() => setActiveTab('audit')}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span>📋 Live Inspection</span>
            </button>

            <button
              type="button"
              className={`console-tab-btn ${activeTab === 'cctv' ? 'active' : ''}`}
              onClick={() => setActiveTab('cctv')}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                <line x1="7" y1="2" x2="7" y2="22" />
                <line x1="17" y1="2" x2="17" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="2" y1="7" x2="7" y2="7" />
                <line x1="2" y1="17" x2="7" y2="17" />
                <line x1="17" y1="17" x2="22" y2="17" />
                <line x1="17" y1="7" x2="22" y2="7" />
              </svg>
              <span>📹 Facility Camera</span>
            </button>

            <button
              type="button"
              className={`console-tab-btn ${activeTab === 'radar' ? 'active' : ''}`}
              onClick={() => setActiveTab('radar')}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
              <span>📍 150m Location Radar</span>
            </button>
          </div>

          <div className="console-status-pill">
            <span className="status-ping" />
            <span>LIVE PREVIEW</span>
          </div>
        </div>

        {/* Console Body */}
        <div className="console-body">
          {/* Metadata Bar */}
          <div className="console-meta-ribbon">
            <div className="meta-cell">
              <span className="meta-label font-mono">INSPECTION ID</span>
              <span className="meta-val font-mono">INS-2026-0942</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label font-mono">FACILITY VISITED</span>
              <span className="meta-val font-mono">South-East Delhi Center</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label font-mono">GOVT. INSPECTOR</span>
              <span className="meta-val">Insp. Vikram Malhotra</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label font-mono">LIVE TIME</span>
              <span className="meta-val font-mono">{currentTime} IST</span>
            </div>
          </div>

          {/* TAB 1: FIELD AUDIT CONSOLE */}
          {activeTab === 'audit' && (
            <div className="console-tab-content">
              {/* Presence gate status */}
              <div className="console-verification-gate">
                <div className="gate-metric verified">
                  <div className="gate-icon-wrap">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17L4 12" />
                    </svg>
                  </div>
                  <div>
                    <div className="gate-title">PHYSICAL PRESENCE PROVEN</div>
                    <div className="gate-desc">Officer is 14.2 meters from the door (Must be within 150m)</div>
                  </div>
                </div>

                <div className="gate-metric verified">
                  <div className="gate-icon-wrap">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17L4 12" />
                    </svg>
                  </div>
                  <div>
                    <div className="gate-title">WALL QR CODE SCANNED</div>
                    <div className="gate-desc">Facility token verified on-site · Cannot be scanned from home</div>
                  </div>
                </div>
              </div>

              {/* Progress & evidence row */}
              <div className="console-main-grid">
                {/* Statutory Checklist */}
                <div className="console-panel">
                  <div className="panel-header">
                    <span className="panel-title">Safety & Cleanliness Evaluation</span>
                    <span className="panel-tag status-pass font-mono">10/10 CHECKED</span>
                  </div>

                  <div className="scoring-summary">
                    <div className="score-number-wrap">
                      <span className="score-num font-mono">94</span>
                      <span className="score-denom font-mono">/ 100</span>
                    </div>
                    <div className="score-text">
                      <div className="score-grade font-semibold text-slate-900">OFFICIAL PASS</div>
                      <div className="score-sub text-slate-500 text-xs">Fire exits, drinking water, and facilities certified.</div>
                    </div>
                  </div>

                  <div className="checklist-preview-list">
                    <div className="check-row">
                      <span className="check-bullet pass">✓</span>
                      <span className="check-name">Emergency fire exit unblocked & clearly lit</span>
                      <span className="check-badge pass">PASS</span>
                    </div>
                    <div className="check-row">
                      <span className="check-bullet pass">✓</span>
                      <span className="check-name">Fire extinguisher refill seals active & inspected</span>
                      <span className="check-badge pass">PASS</span>
                    </div>
                    <div className="check-row">
                      <span className="check-bullet warn">!</span>
                      <span className="check-name">Corridor lighting requires maintenance</span>
                      <span className="check-badge warn">ATTN</span>
                    </div>
                    <div className="check-row">
                      <span className="check-bullet pass">✓</span>
                      <span className="check-name">First aid kit & clean drinking water available</span>
                      <span className="check-badge pass">PASS</span>
                    </div>
                  </div>
                </div>

                {/* Evidence Photo */}
                <div className="console-panel">
                  <div className="panel-header">
                    <span className="panel-title">Tamper-Proof Photo Proof</span>
                    <span className="panel-tag font-mono text-xs">GPS CERTIFIED</span>
                  </div>

                  <div className="evidence-preview-card">
                    <div className="evidence-img-container">
                      <img src="/hero-inspection.jpg" alt="Inspection photo" className="evidence-img" />
                      <div className="evidence-overlay">
                        <span className="overlay-badge font-mono">LIVE STAMP</span>
                        <span className="overlay-coords font-mono">28.5577° N, 77.3745° E</span>
                      </div>
                    </div>

                    <div className="evidence-metadata">
                      <div className="ev-row">
                        <span className="ev-lbl font-mono">Tamper Lock</span>
                        <span className="ev-val font-mono text-emerald-700 font-semibold">Verified Digital Seal</span>
                      </div>
                      <div className="ev-row">
                        <span className="ev-lbl font-mono">Officer Phone</span>
                        <span className="ev-val font-mono">Govt. Phone #09B3</span>
                      </div>
                      <div className="ev-row">
                        <span className="ev-lbl font-mono">Photo Source</span>
                        <span className="ev-val font-semibold text-emerald-700">Live Camera Only (No Gallery)</span>
                      </div>
                    </div>
                  </div>

                  <div className="console-action-footer">
                    <div className="action-status-indicator">
                      <span className="status-dot-emerald" />
                      <span className="text-xs text-slate-700 font-medium">Delivered to Ministry in 38ms</span>
                    </div>
                    <span className="font-mono text-xs text-slate-400">NO DELAY</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE CCTV GATEWAY */}
          {activeTab === 'cctv' && (
            <div className="console-tab-content cctv-tab-view">
              <div className="cctv-player-frame">
                <video
                  key={selectedCam}
                  src={selectedCam}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="cctv-video-stream"
                />

                {/* On-screen CCTV OSD HUD */}
                <div className="cctv-osd-top">
                  <div className="cctv-rec-indicator">
                    <span className="rec-dot-blinking" />
                    <span className="font-mono text-xs font-bold text-red-500">LIVE FEED</span>
                  </div>
                  <div className="cctv-cam-title font-mono text-xs text-white">
                    SOUTH-EAST DELHI FACILITY // {selectedCam.includes('cam1') ? 'MAIN ENTRANCE' : selectedCam.includes('cam2') ? 'CORRIDOR' : 'ENTRY GATE'}
                  </div>
                  <div className="cctv-clock font-mono text-xs text-emerald-400">
                    2026-09-17 {currentTime} IST
                  </div>
                </div>

                <div className="cctv-osd-bottom">
                  <div className="font-mono text-xs text-slate-300">
                    PURPOSE: SUPERVISORS CAN VERIFY ON-SITE ACTIVITY REMOTELY
                  </div>
                  <div className="font-mono text-xs text-slate-300">
                    STREAM QUALITY: HD 1080p
                  </div>
                </div>
              </div>

              {/* Camera Switcher Strip */}
              <div className="cctv-cam-selector-strip">
                <span className="font-mono text-xs text-slate-500 mr-2">CHOOSE CAMERA VIEW:</span>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam1') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam1.webm')}
                >
                  Camera 1: Main Entrance
                </button>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam2') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam2.mp4')}
                >
                  Camera 2: Hallway Corridor
                </button>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam3') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam3.mp4')}
                >
                  Camera 3: Gate 1
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: 150M GEO-RADAR */}
          {activeTab === 'radar' && (
            <div className="console-tab-content radar-tab-view">
              <div className="radar-layout">
                {/* Simulated Radar Visual */}
                <div className="radar-display-canvas">
                  <div className="radar-grid-bg" />
                  <div className="radar-ring radar-ring-3" />
                  <div className="radar-ring radar-ring-2" />
                  <div className="radar-ring radar-ring-1" />
                  <div className="radar-sweep-beam" />

                  {/* Target Facility Marker (Center) */}
                  <div className="radar-target-marker">
                    <div className="target-core" />
                    <span className="target-tag font-mono">Facility Center (Delhi)</span>
                  </div>

                  {/* Field Officer Marker */}
                  <div className="radar-officer-marker">
                    <div className="officer-core" />
                    <div className="officer-beacon-pulse" />
                    <span className="officer-tag font-mono">Officer (14.2m away)</span>
                  </div>

                  {/* Geofence Boundary Label */}
                  <div className="radar-boundary-label font-mono">
                    150-METER REQUIRED PROXIMITY ZONE
                  </div>
                </div>

                {/* Telemetry Readout Side */}
                <div className="radar-telemetry-sidebar">
                  <div className="telemetry-block-head font-mono">HOW LOCATION PROOF WORKS</div>

                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Distance to building</span>
                    <span className="t-val font-mono text-emerald-600 font-bold">14.2 meters away</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Required radius</span>
                    <span className="t-val font-mono">Within 150 meters</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Satellite GPS accuracy</span>
                    <span className="t-val font-mono">High Precision (11 Satellites)</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Presence check</span>
                    <span className="t-val font-mono text-emerald-600 font-semibold">INSIDE PERIMETER (OK)</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Fake GPS detection</span>
                    <span className="t-val font-mono text-emerald-600">ZERO FAKE APPS FOUND</span>
                  </div>

                  <div className="radar-status-box font-mono">
                    [CHECKLIST UNLOCKED] The officer is standing directly on site. If the officer leaves the 150-meter perimeter, the app immediately locks the inspection form.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

