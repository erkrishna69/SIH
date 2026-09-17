'use client';

import React from 'react';

/**
 * Operational Comparison:
 * Contrasts legacy manual paper-based inspections against NIRIKSHAN's digital infrastructure.
 */
export default function OperationalComparison() {
  const comparisonRows = [
    {
      parameter: 'Field Presence Verification',
      legacy: 'Unverified paper registers; susceptible to off-site proxy claims.',
      nirikshan: 'Dual-Factor 150m GPS geofence + premises QR challenge verification.',
      status: 'VERIFIED',
    },
    {
      parameter: 'Evidence Integrity',
      legacy: 'Detached photographs without verifiable GPS or timecode stamps.',
      nirikshan: 'Hard-stamped EXIF watermarks with SHA-256 cryptographic seal.',
      status: 'IMMUTABLE',
    },
    {
      parameter: 'Reporting Velocity',
      legacy: '7 to 14 days delay while paper dossiers are compiled and mailed.',
      nirikshan: 'Instantaneous on-site scoring with sub-second WebSocket HQ sync.',
      status: 'SUB-SECOND',
    },
    {
      parameter: 'Compliance Standardization',
      legacy: 'Subjective officer opinions and variable handwritten notes.',
      nirikshan: 'Ministry-standardized deterministic digital checklist scoring.',
      status: 'STANDARDIZED',
    },
    {
      parameter: 'Supervisory Surveillance',
      legacy: 'Zero remote visibility into on-site conditions during audits.',
      nirikshan: 'Integrated WebRTC/RTSP live CCTV camera gateway with motion alerts.',
      status: 'LIVE STREAM',
    },
  ];

  return (
    <section className="section-pad section-comparison">
      <div className="container">
        {/* Section Header */}
        <div className="section-header text-center">
          <div className="eyebrow-label">OPERATIONAL TRANSFORMATION</div>
          <h2 className="section-title">Manual Inspections vs. NIRIKSHAN Infrastructure</h2>
          <p className="section-subtitle mx-auto">
            A systemic shift from vulnerable manual paper reporting to cryptographically certified, real-time public administration.
          </p>
        </div>

        {/* Comparison Table Grid */}
        <div className="comparison-table-wrapper">
          <div className="comparison-table-header">
            <div className="comp-col-param font-mono">INSPECTION PARAMETER</div>
            <div className="comp-col-legacy font-mono text-red-600">LEGACY PAPER AUDITS</div>
            <div className="comp-col-nirikshan font-mono text-blue-600">NIRIKSHAN DIGITAL PLATFORM</div>
          </div>

          <div className="comparison-table-body">
            {comparisonRows.map((row, idx) => (
              <div key={idx} className="comparison-row">
                <div className="comp-col-param font-semibold text-slate-900">
                  {row.parameter}
                </div>

                <div className="comp-col-legacy">
                  <div className="legacy-cross-badge">
                    <span className="cross-icon">✕</span>
                    <span>{row.legacy}</span>
                  </div>
                </div>

                <div className="comp-col-nirikshan">
                  <div className="nirikshan-check-badge">
                    <span className="check-icon">✓</span>
                    <div>
                      <span>{row.nirikshan}</span>
                      <span className="comp-status-pill font-mono">{row.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
