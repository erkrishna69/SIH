'use client';

import React, { useState, useEffect } from 'react';
import LiveTelemetryTicker from './LiveTelemetryTicker';
import HeroPreview from './HeroPreview';
import WorkflowStepper from './workflow-stepper';
import InteractiveJourney from './InteractiveJourney';
import OperationalComparison from './OperationalComparison';
import TechnologySection from './technology';
import FAQ from './faq';
import {
  LINKS,
  problems,
  impactMetrics,
} from '@/lib/content';

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="platform-shell">
      {/* 1. Government-Grade Minimal Header */}
      <header className={`site-header ${scrolled ? 'header-scrolled' : ''}`}>
        <div className="container header-container">
          {/* Brand / Emblem */}
          <a href="#" className="brand-group" aria-label="NIRIKSHAN Home">
            <div className="brand-badge-icon">
              <img src="/favicon.png" alt="NIRIKSHAN Emblem" width="22" height="22" />
            </div>
            <div className="brand-labels">
              <span className="brand-name">NIRIKSHAN</span>
              <span className="brand-sub font-mono">DIGITAL INSPECTION INFRASTRUCTURE</span>
            </div>
          </a>

          {/* Navigation Links */}
          <nav className={`nav-menu ${mobileMenuOpen ? 'nav-mobile-active' : ''}`}>
            <a href="#problem" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
              The Problem
            </a>
            <a href="#how-it-works" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
              How It Works
            </a>
            <a href="#journey" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
              Live Simulator
            </a>
            <a href="#comparison" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
              Old vs New
            </a>
            <a href="#technology" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
              Security
            </a>
            <a href="#outcomes" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
              Real Impact
            </a>
            <a href="#faq" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
              FAQ
            </a>
          </nav>

          {/* Header Action Buttons */}
          <div className="header-actions">
            <a
              href={LINKS.login}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
            >
              Admin Login
            </a>
            <a
              href={LINKS.app}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-sm"
            >
              <span>Download App</span>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 2v9m0 0l-3-3m3 3l3-3M3 14h10" />
              </svg>
            </a>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className="mobile-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {mobileMenuOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Live Technical Telemetry Bar */}
      <LiveTelemetryTicker />

      <main>
        {/* 3. Authoritative Hero Section */}
        <section className="hero-section">
          <div className="container hero-layout-grid">
            {/* Left Column: Mission Statement & Actions */}
            <div className="hero-copy-col">
              <div className="eyebrow-label">
                <span className="eyebrow-dot" />
                VERIFIED GOVERNMENT INSPECTION PLATFORM
              </div>

              <h1 className="hero-heading">
                Making Public Inspections Honest, Verified & Paperless.
              </h1>

              <p className="hero-lead">
                NIRIKSHAN ensures government officers actually visit hospitals, schools, and public facilities in person, captures tamper-proof live photos with GPS timestamps, and delivers instant inspection reports to headquarters in seconds—stopping fake check-ins and lost paperwork forever.
              </p>

              <div className="hero-cta-group">
                <a
                  href={LINKS.login}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <span>Launch Admin Portal</span>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </a>

                <a href="#journey" className="btn btn-secondary">
                  Try Interactive Simulator →
                </a>
              </div>

              {/* Technical Badges */}
              <div className="hero-specs-strip">
                <div className="spec-pill">
                  <span className="spec-dot" />
                  <span>📍 Must Be On Site (150m GPS)</span>
                </div>
                <div className="spec-pill">
                  <span className="spec-dot" />
                  <span>📷 Tamper-Proof Live Photos</span>
                </div>
                <div className="spec-pill">
                  <span className="spec-dot" />
                  <span>⚡ Instant Head Office Reports</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Multi-Tab Operational Console */}
            <div className="hero-visual-col">
              <HeroPreview />
            </div>
          </div>
        </section>

        {/* 4. The Problem — Editorial / Enterprise Analysis */}
        <section id="problem" className="section-pad section-problem">
          <div className="container">
            <div className="problem-editorial-header">
              <div className="eyebrow-label">THE PROBLEM WITH OLD PAPER AUDITS</div>
              <h2 className="editorial-title">
                Paper inspections are easy to fake and slow to fix.
              </h2>
              <p className="editorial-subtitle">
                When government audits rely on paper registers and unverified gallery photos, supervisors cannot prove if an officer actually visited, and reports take weeks to reach decision-makers.
              </p>
            </div>

            <div className="problem-editorial-grid">
              {problems.map((p) => (
                <div key={p.num} className="problem-item">
                  <div className="problem-num font-mono">{p.num}</div>
                  <h3 className="problem-title">{p.title}</h3>
                  <p className="problem-desc">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. How NIRIKSHAN Works — Process Timeline */}
        <section id="how-it-works" className="section-pad section-how">
          <div className="container">
            <div className="section-header text-center">
              <div className="eyebrow-label">HOW NIRIKSHAN WORKS</div>
              <h2 className="section-title">5 Simple Steps From Start to Finish</h2>
              <p className="section-subtitle mx-auto">
                Every step from assigning an officer to delivering the final score to headquarters is automatic, physically verified, and impossible to cheat.
              </p>
            </div>

            <WorkflowStepper />
          </div>
        </section>

        {/* 6. Living Field Journey Simulator */}
        <InteractiveJourney />

        {/* 7. Operational Transformation Comparison */}
        <OperationalComparison />

        {/* 8. Trust, Security & Technology Architecture */}
        <TechnologySection />

        {/* 9. Measurable Outcomes / Impact */}
        <section id="outcomes" className="section-pad section-outcomes">
          <div className="container">
            <div className="section-header">
              <div className="eyebrow-label">PROVEN REAL-WORLD IMPACT</div>
              <h2 className="section-title">Real Results for Citizens and Government</h2>
              <p className="section-subtitle">
                Replacing paper delays with honest digital proof and real-time safety alerts across all public facilities.
              </p>
            </div>

            <div className="outcomes-grid">
              {impactMetrics.map((item) => (
                <div key={item.label} className="outcome-card">
                  <div className="outcome-metric font-mono">{item.metric}</div>
                  <div className="outcome-label">{item.label}</div>
                  <p className="outcome-desc">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Frequently Asked Questions */}
        <FAQ />

        {/* 11. Final Call to Action & Distribution */}
        <section className="section-pad section-cta">
          <div className="container cta-container">
            <div className="cta-content-grid">
              <div className="cta-left">
                <div className="eyebrow-label text-slate-400">READY TO UPGRADE</div>
                <h2 className="cta-heading">Make every public inspection honest and verifiable.</h2>
                <p className="cta-sub">
                  Equip field officers with a simple mobile app and give state directors real-time visibility into every public facility.
                </p>

                <div className="cta-buttons">
                  <a
                    href={LINKS.login}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                  >
                    View Admin Portal
                  </a>
                  <a
                    href={LINKS.app}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary"
                  >
                    Download Officer APK
                  </a>
                </div>
              </div>

              <div className="cta-right">
                <div className="qr-terminal-card">
                  <div className="qr-terminal-header">
                    <span className="font-mono text-xs">OFFICER APP DISTRIBUTION</span>
                    <span className="font-mono text-xs text-emerald-600">v1.0.0 RELEASE</span>
                  </div>
                  <div className="qr-display-box">
                    <img
                      src="/nirikshan-app-qr.svg"
                      alt="Scan to Install NIRIKSHAN APK"
                      width="160"
                      height="160"
                      className="qr-vector"
                    />
                  </div>
                  <div className="qr-caption font-mono">
                    Scan via Android camera for direct installation
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Enterprise Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top-grid">
            <div className="footer-identity-col">
              <div className="footer-brand-title">NIRIKSHAN</div>
              <p className="footer-brand-desc">
                Digital inspection and verification platform for statutory audits, physical presence gating, and real-time administrative oversight.
              </p>
              <div className="footer-credential-pill font-mono">
                Team SquareX · Smart India Hackathon 2026 · PS: SIH26095
              </div>
            </div>

            <div className="footer-links-col">
              <span className="footer-col-title">Platform</span>
              <ul className="footer-links-list">
                <li><a href="#problem">Problem Analysis</a></li>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#journey">Operational Journey</a></li>
                <li><a href="#technology">Security Architecture</a></li>
                <li><a href="#outcomes">Operational Outcomes</a></li>
              </ul>
            </div>

            <div className="footer-links-col">
              <span className="footer-col-title">Resources</span>
              <ul className="footer-links-list">
                <li><a href={LINKS.login} target="_blank" rel="noreferrer">Admin Command Center</a></li>
                <li><a href={LINKS.app} target="_blank" rel="noreferrer">Field Officer APK</a></li>
                <li><a href={LINKS.report} target="_blank" rel="noreferrer">Technical Architecture Report</a></li>
                <li><a href={LINKS.github} target="_blank" rel="noreferrer">GitHub Repository</a></li>
                <li><a href={LINKS.demo} target="_blank" rel="noreferrer">System Demonstration Video</a></li>
              </ul>
            </div>

            <div className="footer-links-col">
              <span className="footer-col-title">Governance</span>
              <ul className="footer-links-list">
                <li><span className="text-slate-400">Statutory Guidelines</span></li>
                <li><span className="text-slate-400">Zero-Trust Presence Policy</span></li>
                <li><span className="text-slate-400">SHA-256 Audit Verification</span></li>
                <li><span className="text-slate-400">Data Protection Standards</span></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <div className="footer-copy font-mono">
              © 2026 NIRIKSHAN. Open Digital Public Infrastructure Architecture.
            </div>
            <div className="footer-status-pill font-mono">
              <span className="status-dot-emerald" />
              <span>GATEWAY ACTIVE · ALL ZONES MONITORED</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
