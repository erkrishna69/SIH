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
        <div className="section-header text-center">
          <div className="eyebrow-label">SECURITY & TRUST</div>
          <h2 className="section-title">Built for the Field. Impossible to Cheat.</h2>
          <p className="section-subtitle mx-auto">
            How NIRIKSHAN uses smart mobile safeguards to ensure honest presence, prevent fake pictures, and protect public safety.
          </p>
        </div>

        {/* Security Architecture 2x2 Grid */}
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
      </div>
    </section>
  );
}
