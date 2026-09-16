'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Icon } from './icon';
import FAQ from './faq';
import WorkflowStepper from './workflow-stepper';
import {
  LINKS,
  problems,
  techStack,
  techSpecs,
  impactCards,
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
    <div>
      {/* 1. Navbar */}
      <header className={`nav-shell ${scrolled ? 'nav-scrolled' : ''}`}>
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
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                Inspect. Verify. Act.
              </motion.h1>
              <motion.p
                className="hero-desc"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                NIRIKSHAN is a digital inspection platform that verifies field presence,
                captures evidence, and helps supervisors respond to inspection issues
                in real time.
              </motion.p>
              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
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
              </motion.div>
            </div>

            <motion.div
              className="hero-device-wrapper"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="hero-glow" />
              <div className="device-frame device-floating">
                <div className="terminal-status-bar">
                  <div className="terminal-status-badge">
                    <span className="terminal-status-dot" />
                    <span className="terminal-status-text">LIVE</span>
                    <span className="terminal-status-sub">Terminal Online</span>
                  </div>
                </div>
                <div className="device-screen">
                  <img
                    src="/app-screen.png"
                    alt="NIRIKSHAN Officer Mobile App"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. The Problem */}
        <section id="problem" className="section-pad section-subtle">
          <div className="container">
            <div className="section-header">
              <h2>The Problem</h2>
            </div>
            <div className="problem-grid">
              {problems.map((p, idx) => (
                <motion.div
                  key={p.num}
                  className="problem-card"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <span className="card-num">{p.num}</span>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </motion.div>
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
            <WorkflowStepper />
          </div>
        </section>

        {/* 5. Technology */}
        <section id="technology" className="section-pad section-subtle">
          <div className="container">
            <div className="section-header">
              <h2>Technology</h2>
            </div>
            <div className="tech-grid">
              {techStack.map((t, idx) => (
                <motion.div
                  key={t.layer}
                  className="tech-card"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <span className="tech-tag">{t.layer}</span>
                  <h3>{t.framework}</h3>
                  <p>{t.details}</p>
                </motion.div>
              ))}
            </div>
            <div className="specs-strip">
              {techSpecs.map((s, idx) => (
                <motion.div
                  key={s.label}
                  className="spec-item"
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                >
                  <span className="spec-label">{s.label}:</span>
                  <span className="spec-value">{s.value}</span>
                </motion.div>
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
              {impactCards.map((c, idx) => (
                <motion.div
                  key={c.title}
                  className="impact-card"
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                </motion.div>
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
              <div className="qr-container-relative">
                <span className="qr-reticle-corner qr-reticle-tl" />
                <span className="qr-reticle-corner qr-reticle-tr" />
                <span className="qr-reticle-corner qr-reticle-bl" />
                <span className="qr-reticle-corner qr-reticle-br" />
                <div className="qr-image-wrapper">
                  <img src="/nirikshan-app-qr.svg" alt="NIRIKSHAN Officer App QR Code" />
                </div>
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
