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
              <span>Field Audit Console</span>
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
              <span>Live CCTV Gateway</span>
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
              <span>150m Geo-Radar</span>
            </button>
          </div>

          <div className="console-status-pill">
            <span className="status-ping" />
            <span>LIVE HQ DISPATCH</span>
          </div>
        </div>

        {/* Console Body */}
        <div className="console-body">
          {/* Metadata Bar */}
          <div className="console-meta-ribbon">
            <div className="meta-cell">
              <span className="meta-label font-mono">INSPECTION FILE</span>
              <span className="meta-val font-mono">INS-2026-0942</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label font-mono">PREMISES TARGET</span>
              <span className="meta-val font-mono">MOSJE-001 · SE-DELHI</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label font-mono">OFFICER BADGE</span>
              <span className="meta-val">Insp. V. Malhotra (DL-9012)</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label font-mono">TIME (IST)</span>
              <span className="meta-val font-mono">{currentTime}</span>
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
                    <div className="gate-title">GPS GEOFENCE VALIDATED</div>
                    <div className="gate-desc">14.2 m from facility center (150m boundary unlocked)</div>
                  </div>
                </div>

                <div className="gate-metric verified">
                  <div className="gate-icon-wrap">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17L4 12" />
                    </svg>
                  </div>
                  <div>
                    <div className="gate-title">PREMISES QR CHALLENGE</div>
                    <div className="gate-desc">Scanned: NIRIKSHAN:MOSJE-001 · Signature Valid</div>
                  </div>
                </div>
              </div>

              {/* Progress & evidence row */}
              <div className="console-main-grid">
                {/* Statutory Checklist */}
                <div className="console-panel">
                  <div className="panel-header">
                    <span className="panel-title">Statutory Audit Scoring</span>
                    <span className="panel-tag status-pass font-mono">10/10 EVALUATED</span>
                  </div>

                  <div className="scoring-summary">
                    <div className="score-number-wrap">
                      <span className="score-num font-mono">94</span>
                      <span className="score-denom font-mono">/ 100</span>
                    </div>
                    <div className="score-text">
                      <div className="score-grade font-semibold text-slate-900">STATUTORY PASS</div>
                      <div className="score-sub text-slate-500 text-xs">Fire safety, sanitation, & physical occupancy validated.</div>
                    </div>
                  </div>

                  <div className="checklist-preview-list">
                    <div className="check-row">
                      <span className="check-bullet pass">✓</span>
                      <span className="check-name">Emergency Evacuation Exit Signage & Clear Access</span>
                      <span className="check-badge pass">PASS</span>
                    </div>
                    <div className="check-row">
                      <span className="check-bullet pass">✓</span>
                      <span className="check-name">Dual Fire Extinguisher Refill & Inspection Seals</span>
                      <span className="check-badge pass">PASS</span>
                    </div>
                    <div className="check-row">
                      <span className="check-bullet warn">!</span>
                      <span className="check-name">Secondary Entry CCTV Angle & Lighting Coverage</span>
                      <span className="check-badge warn">ATTN</span>
                    </div>
                    <div className="check-row">
                      <span className="check-bullet pass">✓</span>
                      <span className="check-name">Medical Isolation Bay & First Aid Inventory</span>
                      <span className="check-badge pass">PASS</span>
                    </div>
                  </div>
                </div>

                {/* Evidence Photo */}
                <div className="console-panel">
                  <div className="panel-header">
                    <span className="panel-title">Geo-Tagged Evidence</span>
                    <span className="panel-tag font-mono text-xs">EXIF CERTIFIED</span>
                  </div>

                  <div className="evidence-preview-card">
                    <div className="evidence-img-container">
                      <img src="/hero-inspection.jpg" alt="Inspection photo" className="evidence-img" />
                      <div className="evidence-overlay">
                        <span className="overlay-badge font-mono">WATERMARKED</span>
                        <span className="overlay-coords font-mono">28.5577° N, 77.3745° E</span>
                      </div>
                    </div>

                    <div className="evidence-metadata">
                      <div className="ev-row">
                        <span className="ev-lbl font-mono">SHA-256</span>
                        <span className="ev-val font-mono">8f2a...c041</span>
                      </div>
                      <div className="ev-row">
                        <span className="ev-lbl font-mono">Device ID</span>
                        <span className="ev-val font-mono">SM-A546E-09b3</span>
                      </div>
                      <div className="ev-row">
                        <span className="ev-lbl font-mono">Audit State</span>
                        <span className="ev-val font-semibold text-emerald-700">CERTIFIED ON-SITE</span>
                      </div>
                    </div>
                  </div>

                  <div className="console-action-footer">
                    <div className="action-status-indicator">
                      <span className="status-dot-emerald" />
                      <span className="text-xs text-slate-700 font-medium">Synced with State Ministry Gateway</span>
                    </div>
                    <span className="font-mono text-xs text-slate-400">LATENCY: 38ms</span>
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
                    <span className="font-mono text-xs font-bold text-red-500">LIVE REC</span>
                  </div>
                  <div className="cctv-cam-title font-mono text-xs text-white">
                    FACILITY MOSJE-001 // SEC-CAM-{selectedCam.includes('cam1') ? '01' : selectedCam.includes('cam2') ? '02' : '03'}
                  </div>
                  <div className="cctv-clock font-mono text-xs text-emerald-400">
                    2026-09-17 {currentTime} IST
                  </div>
                </div>

                <div className="cctv-osd-bottom">
                  <div className="font-mono text-xs text-slate-300">
                    STATUS: MOTION DETECTED · RTSP/WEBRTC STREAMING
                  </div>
                  <div className="font-mono text-xs text-slate-300">
                    1080p @ 30 FPS · BITRATE: 2.1 Mbps
                  </div>
                </div>
              </div>

              {/* Camera Switcher Strip */}
              <div className="cctv-cam-selector-strip">
                <span className="font-mono text-xs text-slate-500 mr-2">SWITCH CHANNEL:</span>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam1') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam1.webm')}
                >
                  CAM 01: Main Facility Bay
                </button>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam2') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam2.mp4')}
                >
                  CAM 02: Verification Corridor
                </button>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam3') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam3.mp4')}
                >
                  CAM 03: Entry Gate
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
                    <span className="target-tag font-mono">MOSJE-001 (HQ)</span>
                  </div>

                  {/* Field Officer Marker */}
                  <div className="radar-officer-marker">
                    <div className="officer-core" />
                    <div className="officer-beacon-pulse" />
                    <span className="officer-tag font-mono">DL-IND-9012 (14.2m)</span>
                  </div>

                  {/* Geofence Boundary Label */}
                  <div className="radar-boundary-label font-mono">
                    150M STATUTORY GEOFENCE PERIMETER
                  </div>
                </div>

                {/* Telemetry Readout Side */}
                <div className="radar-telemetry-sidebar">
                  <div className="telemetry-block-head font-mono">GEOSPATIAL TELEMETRY</div>

                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Current Distance</span>
                    <span className="t-val font-mono text-emerald-600 font-bold">14.2 meters</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Geofence Radius</span>
                    <span className="t-val font-mono">150.0 meters</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Satellite GPS Fix</span>
                    <span className="t-val font-mono">11 SVs (Accuracy: 3.2m)</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Euclidean Proximity</span>
                    <span className="t-val font-mono text-emerald-600 font-semibold">INSIDE BOUNDS</span>
                  </div>
                  <div className="telemetry-stat-row">
                    <span className="t-lbl">Mock Location Check</span>
                    <span className="t-val font-mono text-emerald-600">ZERO SPOOFING DETECTED</span>
                  </div>

                  <div className="radar-status-box font-mono">
                    [GATE STATUS: UNLOCKED] Officer is physically present within registered premises bounds.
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
