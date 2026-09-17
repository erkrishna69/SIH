'use client';

import React from 'react';
import { securityArchitecture, techStackData } from '@/lib/content';

/**
 * Trust, Security & Technology Architecture Section.
 * Designed with restrained Swiss modernism and high technical credibility.
 */
export default function TechnologySection() {
  return (
    <section id="technology" className="section-pad section-tech-arch">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="eyebrow-label">SYSTEM ARCHITECTURE & INTEGRITY</div>
          <h2 className="section-title">Built for the Field. Engineered for Integrity.</h2>
          <p className="section-subtitle">
            A zero-trust inspection architecture engineered to eliminate evidence tampering, verify physical presence, and maintain statutory audit trails.
          </p>
        </div>

        {/* Security Architecture 2x3 Grid */}
        <div className="security-grid">
          {securityArchitecture.map((sec) => (
            <div key={sec.title} className="security-card">
              <div className="sec-card-header">
                <span className="sec-category font-mono">{sec.category}</span>
                <span className="sec-standard font-mono">{sec.standard}</span>
              </div>
              <h3 className="sec-title">{sec.title}</h3>
              <p className="sec-desc">{sec.description}</p>
            </div>
          ))}
        </div>

        {/* Technical Infrastructure Ledger */}
        <div className="infra-ledger-block">
          <div className="ledger-header">
            <span className="ledger-title">Core Technology Infrastructure</span>
            <span className="font-mono text-xs text-slate-500">PRODUCTION DEPLOYMENT MATRIX</span>
          </div>

          <div className="ledger-table">
            <div className="ledger-row ledger-head">
              <span className="col-layer">LAYER</span>
              <span className="col-tech">TECHNOLOGY</span>
              <span className="col-role">OPERATIONAL ROLE</span>
              <span className="col-specs">SYSTEM SPECIFICATION</span>
            </div>

            {techStackData.map((tech) => (
              <div key={tech.layer} className="ledger-row">
                <span className="col-layer font-mono font-medium text-slate-900">{tech.layer}</span>
                <span className="col-tech font-semibold text-slate-900">{tech.tech}</span>
                <span className="col-role text-slate-600">{tech.role}</span>
                <span className="col-specs text-slate-500">{tech.specs}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
