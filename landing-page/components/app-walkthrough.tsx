'use client';

import React from 'react';
import { motion } from 'motion/react';

interface WalkthroughItem {
  stage: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  reverse: boolean;
  tags: string[];
  fieldHighlights: {
    label: string;
    detail: string;
  }[];
  techAndSecurity: {
    label: string;
    detail: string;
  }[];
}

const walkthroughData: WalkthroughItem[] = [
  {
    stage: 'STAGE 01 · AUTHENTICATION',
    title: 'Zero-Trust Officer Login & Device Binding',
    subtitle:
      'Multi-tier authentication verifying field inspector credentials before granting access to sensitive statutory facility audits.',
    image: '/app-screen-1-login.png',
    alt: 'NIRIKSHAN Officer Portal Login Screen',
    reverse: false,
    tags: ['JWT Bearer Auth', 'Hardware Binding', 'Google OAuth 2.0', 'Anti-Spoofing'],
    fieldHighlights: [
      {
        label: 'Dedicated Officer ID',
        detail: 'Pre-registered inspector credentials (e.g. INSP-2026-089) with encrypted PIN authentication.',
      },
      {
        label: 'Unified Google SSO',
        detail: 'One-tap verified single sign-on for rapid, seamless field authentication.',
      },
      {
        label: 'Instant Duty Access',
        detail: 'Immediate session initialization with zero loading lag for rapid deployment.',
      },
    ],
    techAndSecurity: [
      {
        label: 'Hardware UUID Fingerprinting',
        detail: 'App binds to device hardware UUID to prevent proxy logins and unauthorized device swapping.',
      },
      {
        label: 'Short-Lived JWT Tokens',
        detail: 'Cryptographically signed JWT bearer tokens with secure token rotation on every duty cycle.',
      },
      {
        label: 'Root & Emulator Detection',
        detail: 'Real-time safety checks block rooted devices, mock-GPS applications, and runtime hooks.',
      },
    ],
  },
  {
    stage: 'STAGE 02 · REAL-TIME DISPATCH',
    title: 'Live Task Allocation & Geo-Presence Gate',
    subtitle:
      'Dynamic duty dispatch center calculating real-time distance from target facilities and enforcing physical premises verification.',
    image: '/app-screen-2-dashboard.png',
    alt: 'NIRIKSHAN Field Officer Duty Dashboard',
    reverse: true,
    tags: ['Geofencing (150m)', 'Premises QR Gate', 'Live Telemetry', 'WebSocket Sync'],
    fieldHighlights: [
      {
        label: 'Officer Badge & Division',
        detail: 'Official credential card showing regional badge (DL-IND-9012) and active deployment division.',
      },
      {
        label: 'Live Task Counters',
        detail: 'Immediate visibility into assigned duties, completed audits, and active violation alerts.',
      },
      {
        label: 'Geo-Proximity Tagging',
        detail: 'Continuous Euclidean calculation displaying exact distance from inspection target facility.',
      },
    ],
    techAndSecurity: [
      {
        label: 'Dual-Factor Physical Presence',
        detail: 'Combines 150m satellite GPS bounding boxes with physical facility QR code scans.',
      },
      {
        label: 'WebSocket Dispatch Stream',
        detail: 'Instant duty orders pushed directly from central Fastify gateway without manual refresh.',
      },
      {
        label: 'Tamper-Proof Telemetry',
        detail: 'Device battery, network quality, and GPS accuracy stream securely to supervisory HQ.',
      },
    ],
  },
  {
    stage: 'STAGE 03 · STATUTORY AUDIT',
    title: 'Standardized Checklist & Real-Time Scoring',
    subtitle:
      'Interactive digital inspection framework enforcing mandatory statutory guidelines with instant compliance calculation and offline resilience.',
    image: '/app-screen-3-audit.png',
    alt: 'NIRIKSHAN Statutory Audit Checklist',
    reverse: false,
    tags: ['Real-Time Scoring', 'Mandatory Checklists', 'Offline-First Cache', 'Evidence Lock'],
    fieldHighlights: [
      {
        label: 'Dynamic 0–100 Score',
        detail: 'Instant visual audit score calculation (100/100 COMPLIANT PASS) updating as items are answered.',
      },
      {
        label: 'Standardized Requirements',
        detail: 'Ministry-approved evaluation criteria covering Fire & Safety, Evacuation, and Sanitation.',
      },
      {
        label: 'Multi-State Evaluation',
        detail: 'Quick-select Pass, Attention, Fail, and N/A buttons with mandatory photo prompt on violations.',
      },
    ],
    techAndSecurity: [
      {
        label: 'Weighted Scoring Engine',
        detail: 'On-device deterministic algorithm calculates compliance metrics independently of network.',
      },
      {
        label: 'Offline-First Data Cache',
        detail: 'Full checklist cached in local storage; works seamlessly in basements and remote connectivity deadzones.',
      },
      {
        label: 'Mandatory Media Geotags',
        detail: 'Photos captured during attention/fail states are hard-stamped with EXIF GPS and server timestamp.',
      },
    ],
  },
  {
    stage: 'STAGE 04 · VERIFICATION & SUBMIT',
    title: 'Geo-Verified Audit Report & Instant Oversight',
    subtitle:
      'Cryptographically-sealed inspection summary certifying physical presence and streaming findings immediately to the ministry portal.',
    image: '/app-screen-4-report.png',
    alt: 'NIRIKSHAN Inspection Report Summary',
    reverse: true,
    tags: ['Zero-Meter Geo-Lock', 'Instant Admin Push', 'Zero Paperwork', 'Cloudinary Sync'],
    fieldHighlights: [
      {
        label: '100% Passed Certification',
        detail: 'Definitive evaluation outcome certifying full compliance across 10 of 10 statutory criteria.',
      },
      {
        label: 'Physical Presence Lock',
        detail: 'Certifies zero-meter on-site presence directly at the facility premises with timestamped proof.',
      },
      {
        label: 'Audited Facility Breakdown',
        detail: 'Detailed item-by-item log available for instant on-site review by facility supervisors.',
      },
    ],
    techAndSecurity: [
      {
        label: 'Immutable Audit Payload',
        detail: 'Inspection package sealed with SHA-256 hash and officer cryptographic signature.',
      },
      {
        label: 'Zero-Latency HQ Notification',
        detail: 'WebSockets alert central administrative supervisors the moment the official report is submitted.',
      },
      {
        label: 'Automatic Cloud Archival',
        detail: 'Evidence documents and inspection data automatically replicated to Cloudinary and MongoDB Atlas.',
      },
    ],
  },
];

export default function AppWalkthrough() {
  return (
    <section id="app-walkthrough" className="section-pad section-subtle">
      <div className="container">
        {/* Section Header */}
        <div className="section-header" style={{ textAlign: 'center', margin: '0 auto 60px' }}>
          <motion.div
            className="hero-badge"
            style={{ marginBottom: '14px' }}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4 }}
          >
            <span className="hero-badge-tag">MOBILE APP</span>
            <span className="hero-badge-text">Field Officer Application Experience</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            Built for the Field. Engineered for Integrity.
          </motion.h2>

          <motion.p
            style={{ margin: '12px auto 0', maxWidth: '640px' }}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            A step-by-step view inside the live NIRIKSHAN Officer Mobile App — combining
            hardware-level security, geofenced presence verification, and zero-delay reporting.
          </motion.p>
        </div>

        {/* 4 Alternating Walkthrough Rows */}
        <div className="walkthrough-stack">
          {walkthroughData.map((item, idx) => (
            <motion.div
              key={item.stage}
              className={`walkthrough-row ${item.reverse ? 'walkthrough-row-reverse' : ''}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Phone Mockup Column */}
              <div className="walkthrough-device-col">
                <div className="walkthrough-phone-frame">
                  <div className="walkthrough-phone-notch">
                    <span className="walkthrough-notch-camera" />
                    <span className="walkthrough-notch-speaker" />
                  </div>
                  <div className="walkthrough-phone-screen">
                    <img
                      src={item.image}
                      alt={item.alt}
                      width="360"
                      height="800"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>

              {/* Information & Architecture Column */}
              <div className="walkthrough-info-col">
                <span className="walkthrough-stage-badge">{item.stage}</span>
                <h3 className="walkthrough-title">{item.title}</h3>
                <p className="walkthrough-subtitle">{item.subtitle}</p>

                {/* Capability Tags */}
                <div className="walkthrough-tags">
                  {item.tags.map((tag) => (
                    <span key={tag} className="walkthrough-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* 2-Column Info Grid: What's On Screen + Tech & Security */}
                <div className="walkthrough-details-grid">
                  {/* Field Highlights */}
                  <div className="walkthrough-detail-box">
                    <div className="walkthrough-box-head">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="box-head-icon"
                      >
                        <rect x="5" y="2" width="10" height="16" rx="2" />
                        <line x1="10" y1="15" x2="10.01" y2="15" />
                      </svg>
                      <h4>What's on Screen</h4>
                    </div>
                    <ul className="walkthrough-points">
                      {item.fieldHighlights.map((pt) => (
                        <li key={pt.label}>
                          <strong>{pt.label}:</strong> {pt.detail}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech & Security */}
                  <div className="walkthrough-detail-box walkthrough-box-security">
                    <div className="walkthrough-box-head">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="box-head-icon"
                      >
                        <path d="M10 2L3 5V9.5C3 14 6 17.5 10 18.5C14 17.5 17 14 17 9.5V5L10 2Z" />
                        <path d="M8 10L9.5 11.5L12.5 8.5" />
                      </svg>
                      <h4>Tech & Security Architecture</h4>
                    </div>
                    <ul className="walkthrough-points">
                      {item.techAndSecurity.map((pt) => (
                        <li key={pt.label}>
                          <strong>{pt.label}:</strong> {pt.detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
