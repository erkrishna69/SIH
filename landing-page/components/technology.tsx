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
          <div className="eyebrow-label">SECURITY & TRUST</div>
          <h2 className="section-title">Built for the Field. Impossible to Cheat.</h2>
          <p className="section-subtitle">
            How NIRIKSHAN uses smart technology to ensure physical presence, prevent fake photos, and protect public trust.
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
            <span className="ledger-title">How The System Fits Together</span>
            <span className="font-mono text-xs text-slate-500">SYSTEM ARCHITECTURE</span>
          </div>

          <div className="ledger-table">
            <div className="ledger-row ledger-head">
              <span className="col-layer">SYSTEM PART</span>
              <span className="col-tech">TECHNOLOGY</span>
              <span className="col-role">WHAT IT DOES</span>
              <span className="col-specs">KEY ADVANTAGES</span>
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
