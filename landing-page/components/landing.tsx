'use client';

import { useState } from 'react';
import { Icon } from './icon';
import FAQ from './faq';
import {
  LINKS,
  problems,
  workflowSteps,
  techStack,
  techSpecs,
  impactCards,
} from '@/lib/content';

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div>
      {/* 1. Navbar */}
      <header className="nav-shell">
        <div className="container nav">
          <a href="#" className="nav-brand">
            <img src="/favicon.png" alt="NIRIKSHAN" />
            <span>NIRIKSHAN</span>
          </a>

          <nav className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <a href="#problem" onClick={() => setMobileMenuOpen(false)}>
              Problem
            </a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
              How it works
            </a>
            <a href="#technology" onClick={() => setMobileMenuOpen(false)}>
              Technology
            </a>
            <a href="#impact" onClick={() => setMobileMenuOpen(false)}>
              Impact
            </a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>
              FAQ
            </a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <a
              href={LINKS.portal}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary nav-cta"
            >
              Live Portal
            </a>
            <button
              className="menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              <Icon name={mobileMenuOpen ? 'close' : 'menu'} size={18} />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Hero Section */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-content">
              <h1>Inspect. Verify. Act.</h1>
              <p className="hero-desc">
                NIRIKSHAN is a digital inspection platform that verifies field presence,
                captures evidence, and helps supervisors respond to inspection issues
                in real time.
              </p>
              <div className="hero-actions">
                <a
                  href={LINKS.portal}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  Open Live Portal
                </a>
                <a
                  href={LINKS.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  Watch Demo
                </a>
              </div>
            </div>

            <div className="device-frame">
              <div className="device-screen">
                <img
                  src="/app-screen.png"
                  alt="NIRIKSHAN Officer Mobile App"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. The Problem */}
        <section id="problem" className="section-pad section-subtle">
          <div className="container">
            <div className="section-header">
              <h2>The Problem</h2>
            </div>
            <div className="problem-grid">
              {problems.map((p) => (
                <div key={p.num} className="problem-card">
                  <span className="card-num">{p.num}</span>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. How NIRIKSHAN Works */}
        <section id="how-it-works" className="section-pad">
          <div className="container">
            <div className="section-header">
              <h2>How NIRIKSHAN Works</h2>
            </div>
            <div className="workflow-flow">
              {workflowSteps.map((s) => (
                <div key={s.step} className="workflow-card">
                  <span className="step-badge">{s.step}</span>
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Technology */}
        <section id="technology" className="section-pad section-subtle">
          <div className="container">
            <div className="section-header">
              <h2>Technology</h2>
            </div>
            <div className="tech-grid">
              {techStack.map((t) => (
                <div key={t.layer} className="tech-card">
                  <span className="tech-tag">{t.layer}</span>
                  <h3>{t.framework}</h3>
                  <p>{t.details}</p>
                </div>
              ))}
            </div>
            <div className="specs-strip">
              {techSpecs.map((s) => (
                <div key={s.label} className="spec-item">
                  <span className="spec-label">{s.label}:</span>
                  <span className="spec-value">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Impact */}
        <section id="impact" className="section-pad">
          <div className="container">
            <div className="section-header">
              <h2>Impact</h2>
            </div>
            <div className="impact-grid">
              {impactCards.map((c) => (
                <div key={c.title} className="impact-card">
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FAQ */}
        <FAQ />

        {/* 8. Try NIRIKSHAN */}
        <section id="try" className="section-pad section-subtle">
          <div className="container">
            <div className="section-header">
              <h2>Try NIRIKSHAN</h2>
            </div>
            <div className="try-grid">
              <div className="try-card">
                <div>
                  <h3>Officer App</h3>
                  <p>Download the Android application for field inspections.</p>
                </div>
                <a
                  href={LINKS.app}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ alignSelf: 'flex-start' }}
                >
                  Download Officer App
                </a>
              </div>

              <div className="try-card">
                <div>
                  <h3>Admin Portal</h3>
                  <p>Open the monitoring portal.</p>
                </div>
                <a
                  href={LINKS.portal}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  style={{ alignSelf: 'flex-start' }}
                >
                  Open Live Portal
                </a>
              </div>
            </div>

            <div className="qr-box">
              <h4>Scan to Install Officer App</h4>
              <p>Open camera on an Android phone to download directly.</p>
              <div className="qr-image-wrapper">
                <img src="/nirikshan-app-qr.svg" alt="NIRIKSHAN Officer App QR Code" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <footer>
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <h3>NIRIKSHAN</h3>
              <p>Smart Real-Time Monitoring & Inspection Platform</p>
              <div className="footer-meta">Team SquareX · SIH 2026 · SIH26095</div>
            </div>

            <div className="footer-nav-grid">
              <div className="footer-col">
                <h4>Explore</h4>
                <ul>
                  <li>
                    <a href="#problem">Problem</a>
                  </li>
                  <li>
                    <a href="#how-it-works">How it works</a>
                  </li>
                  <li>
                    <a href="#technology">Technology</a>
                  </li>
                  <li>
                    <a href="#impact">Impact</a>
                  </li>
                  <li>
                    <a href="#faq">FAQ</a>
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Resources</h4>
                <ul>
                  <li>
                    <a href={LINKS.portal} target="_blank" rel="noreferrer">
                      Live Portal
                    </a>
                  </li>
                  <li>
                    <a href={LINKS.report} target="_blank" rel="noreferrer">
                      Project Report
                    </a>
                  </li>
                  <li>
                    <a href={LINKS.github} target="_blank" rel="noreferrer">
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a href={LINKS.demo} target="_blank" rel="noreferrer">
                      Demo Video
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 NIRIKSHAN</span>
            <span>Team SquareX</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
