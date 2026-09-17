'use client';

import React from 'react';

/**
 * Operational Comparison:
 * Contrasts legacy manual paper-based inspections against NIRIKSHAN's digital infrastructure.
 */
export default function OperationalComparison() {
  const comparisonRows = [
    {
      parameter: 'Showing Up in Person (No Ghost Visits)',
      legacy: 'Paper registers; officers can fill reports from home or a tea stall with no proof they visited.',
      nirikshan: 'Phone locks to live GPS within 150 meters and scans on-site QR code before unlocking.',
      status: 'VERIFIED ON SITE',
    },
    {
      parameter: 'Photo & Video Proof',
      legacy: 'Old photos from WhatsApp or phone gallery can be reused or sent weeks later.',
      nirikshan: 'Live camera only; time, date, and exact GPS coordinates are stamped permanently on the photo.',
      status: 'TAMPER-PROOF',
    },
    {
      parameter: 'Report Delivery Speed',
      legacy: 'Takes 1 to 2 weeks for paper documents to travel by mail and be entered into computers.',
      nirikshan: 'Delivered in seconds over cellular data; headquarters can read the report instantly.',
      status: 'INSTANT DELIVERY',
    },
    {
      parameter: 'Fair & Unbiased Grading',
      legacy: 'Vague handwritten notes; grading depends on individual officer mood or personal bias.',
      nirikshan: 'Computerized checklist with clear yes/no rules; grades are calculated automatically.',
      status: 'FAIR & OBJECTIVE',
    },
    {
      parameter: 'Supervisor Oversight',
      legacy: 'Senior directors have zero visibility into what is actually happening on the ground.',
      nirikshan: 'Headquarters can view live facility cameras and review real-time alerts as visits happen.',
      status: 'LIVE VISIBILITY',
    },
  ];

  return (
    <section id="comparison" className="section-pad section-comparison">
      <div className="container">
        {/* Section Header */}
        <div className="section-header text-center">
          <div className="eyebrow-label">THE DIFFERENCE IN PLAIN WORDS</div>
          <h2 className="section-title">Old Paper Audits vs. NIRIKSHAN</h2>
          <p className="section-subtitle mx-auto">
            See how moving from vulnerable manual paper files to verified digital inspections protects public safety, citizen trust, and government funds.
          </p>
        </div>

        {/* Comparison Table Grid */}
        <div className="comparison-table-wrapper">
          <div className="comparison-table-header">
            <div className="comp-col-param font-mono">INSPECTION STEP</div>
            <div className="comp-col-legacy font-mono text-red-600">OLD PAPER WAY</div>
            <div className="comp-col-nirikshan font-mono text-blue-600">THE NIRIKSHAN WAY</div>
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
