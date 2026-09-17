'use client';

import React from 'react';
import { productCapabilities } from '@/lib/content';

/**
 * Product Capabilities — The visual centerpiece of NIRIKSHAN.
 * Features:
 * - Refined editorial / enterprise layout (01, 02, 03, 04)
 * - Large product screenshots with uniform subtle 1px border frames
 * - Compact specification rows (DEVICE BINDING, GEO-PRESENCE, REAL-TIME SCORING, AUDIT TRAIL)
 * - No floating novelty mockups or excessive shadows
 */
export default function AppWalkthrough() {
  return (
    <section id="capabilities" className="section-pad section-capabilities">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="eyebrow-label">PLATFORM CAPABILITIES</div>
          <h2 className="section-title">Field Inspection Infrastructure</h2>
          <p className="section-subtitle">
            An integrated technical suite designed to enforce statutory compliance, certify physical presence, and deliver real-time supervisory transparency.
          </p>
        </div>

        {/* Capabilities Stream */}
        <div className="capabilities-stream">
          {productCapabilities.map((item, idx) => (
            <div key={item.id} className="capability-block">
              <div className="capability-grid">
                {/* Text & Specification Rows */}
                <div className="capability-text-side">
                  <div className="capability-step-tag font-mono">
                    PHASE {item.stepNumber} · {item.category}
                  </div>
                  <h3 className="capability-title">{item.title}</h3>
                  <p className="capability-desc">{item.description}</p>

                  {/* Compact Specification Rows */}
                  <div className="capability-specs-list">
                    {item.specs.map((spec) => (
                      <div key={spec.label} className="spec-row">
                        <div className="spec-label font-mono">{spec.label}</div>
                        <div className="spec-value">{spec.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Unified Screenshot Frame */}
                <div className="capability-visual-side">
                  <div className="device-screen-frame">
                    <div className="screen-frame-topbar">
                      <span className="frame-dot" />
                      <span className="frame-dot" />
                      <span className="frame-dot" />
                      <span className="frame-title font-mono text-xs text-slate-400">
                        NIRIKSHAN-CLIENT://VIEW-{item.stepNumber}
                      </span>
                    </div>
                    <div className="screen-image-container">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="capability-screenshot"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {idx < productCapabilities.length - 1 && <div className="capability-divider" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
