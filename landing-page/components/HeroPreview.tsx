'use client';

import React from 'react';

/**
 * Believable, production-grade inspection console visual for the Hero section.
 * Renders realistic UI density, inspection metadata, geo-presence telemetry,
 * checklist progress, and evidence verification tags.
 */
export default function HeroPreview() {
  return (
    <div className="hero-preview-container">
      {/* Console Chrome / Frame */}
      <div className="console-window">
        {/* Top Operational Status Bar */}
        <div className="console-header">
          <div className="console-controls">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>

          <div className="console-title">
            <span className="console-badge-secure">TLS 1.3 ENCRYPTED</span>
            <span className="console-title-text">NIRIKSHAN FIELD OVERSIGHT CONSOLE v2.4</span>
          </div>

          <div className="console-status-pill">
            <span className="status-ping" />
            <span>LIVE DISPATCH</span>
          </div>
        </div>

        {/* Console Body */}
        <div className="console-body">
          {/* Metadata Ribbon */}
          <div className="console-meta-ribbon">
            <div className="meta-cell">
              <span className="meta-label">INSPECTION ID</span>
              <span className="meta-val font-mono">INS-2026-0942</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label">FACILITY IDENTIFIER</span>
              <span className="meta-val font-mono">MOSJE-001 · SE-DEL</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label">DISPATCHED OFFICER</span>
              <span className="meta-val">Insp. Vikram Malhotra (DL-9012)</span>
            </div>
            <div className="meta-cell">
              <span className="meta-label">TIMESTAMP (IST)</span>
              <span className="meta-val font-mono">17 SEP 2026 14:15:08</span>
            </div>
          </div>

          {/* Dual-Factor Geo-Presence & QR Gate Strip */}
          <div className="console-verification-gate">
            <div className="gate-metric verified">
              <div className="gate-icon-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20 6L9 17L4 12" />
                </svg>
              </div>
              <div>
                <div className="gate-title">GPS GEOFENCE VALIDATED</div>
                <div className="gate-desc">14.2 m from facility center (Threshold: 150 m)</div>
              </div>
            </div>

            <div className="gate-metric verified">
              <div className="gate-icon-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20 6L9 17L4 12" />
                </svg>
              </div>
              <div>
                <div className="gate-title">PREMISES QR TOKEN MATCH</div>
                <div className="gate-desc">Code: NIRIKSHAN:MOSJE-001 · Cryptographically Certified</div>
              </div>
            </div>
          </div>

          {/* Main Inspection Progress & Evidence Panel */}
          <div className="console-main-grid">
            {/* Checklist & Real-Time Scoring */}
            <div className="console-panel">
              <div className="panel-header">
                <span className="panel-title">Statutory Checklist Progress</span>
                <span className="panel-tag status-pass">10 / 10 COMPLETED</span>
              </div>

              <div className="scoring-summary">
                <div className="score-number-wrap">
                  <span className="score-num font-mono">94</span>
                  <span className="score-denom font-mono">/ 100</span>
                </div>
                <div className="score-text">
                  <div className="score-grade font-semibold text-slate-900">PASS WITH REMARKS</div>
                  <div className="score-sub text-slate-500 text-xs">Statutory standard met across all fire, sanitation & security mandates.</div>
                </div>
              </div>

              {/* Checklist items list */}
              <div className="checklist-preview-list">
                <div className="check-row">
                  <span className="check-bullet pass">✓</span>
                  <span className="check-name">Emergency Evacuation Exit Signage & Clear Access</span>
                  <span className="check-badge pass">COMPLIANT</span>
                </div>
                <div className="check-row">
                  <span className="check-bullet pass">✓</span>
                  <span className="check-name">Dual Fire Extinguisher Refill & Inspection Seals</span>
                  <span className="check-badge pass">COMPLIANT</span>
                </div>
                <div className="check-row">
                  <span className="check-bullet warn">!</span>
                  <span className="check-name">Perimeter Lighting & Secondary Entry Camera Focus</span>
                  <span className="check-badge warn">ATTENTION REQUIRED</span>
                </div>
                <div className="check-row">
                  <span className="check-bullet pass">✓</span>
                  <span className="check-name">First Aid Medical Kit Inventory & Expiring Supplies</span>
                  <span className="check-badge pass">COMPLIANT</span>
                </div>
              </div>
            </div>

            {/* Evidence & Verification Seal */}
            <div className="console-panel">
              <div className="panel-header">
                <span className="panel-title">Attached Evidence & Integrity Seal</span>
                <span className="panel-tag font-mono text-xs">EXIF GEO-TAGGED</span>
              </div>

              {/* Evidence preview box */}
              <div className="evidence-preview-card">
                <div className="evidence-img-container">
                  <img
                    src="/hero-inspection.jpg"
                    alt="Inspection premises audit"
                    className="evidence-img"
                  />
                  <div className="evidence-overlay">
                    <span className="overlay-badge">WATERMARK CERTIFIED</span>
                    <span className="overlay-coords font-mono">28.55775° N, 77.37453° E · ALT: 218m</span>
                  </div>
                </div>

                <div className="evidence-metadata">
                  <div className="ev-row">
                    <span className="ev-lbl">File Hash</span>
                    <span className="ev-val font-mono">sha256:8f2a...c041</span>
                  </div>
                  <div className="ev-row">
                    <span className="ev-lbl">Hardware UUID</span>
                    <span className="ev-val font-mono">SM-A546E-09b3</span>
                  </div>
                  <div className="ev-row">
                    <span className="ev-lbl">Audit Status</span>
                    <span className="ev-val font-semibold text-emerald-700">SUBMITTED TO HQ</span>
                  </div>
                </div>
              </div>

              {/* Supervisor action bar */}
              <div className="console-action-footer">
                <div className="action-status-indicator">
                  <span className="status-dot-emerald" />
                  <span className="text-xs text-slate-700 font-medium">Synced to State Ministry Gateway</span>
                </div>
                <span className="font-mono text-xs text-slate-400">LATENCY: 42ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
