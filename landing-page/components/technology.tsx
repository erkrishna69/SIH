'use client';

import React from 'react';
import { motion } from 'motion/react';
import {
  technologyCards,
  verificationItems,
  TechnologyCardItem,
  VerificationPillar,
} from '@/lib/content';

/**
 * Authentic, monochrome vector logos for technology stack.
 * Default: monochrome dark slate (#334155 / currentColor).
 * On card hover: turns Royal Blue (#1D4ED8) with subtle 1.04 scale.
 */
function TechLogo({ type }: { type: TechnologyCardItem['logo'] }) {
  switch (type) {
    case 'react':
      // React Native atom & orbital ellipses
      return (
        <svg
          viewBox="0 0 32 32"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="2.5" fill="currentColor" />
          <ellipse cx="16" cy="16" rx="11" ry="4.2" transform="rotate(30 16 16)" />
          <ellipse cx="16" cy="16" rx="11" ry="4.2" transform="rotate(90 16 16)" />
          <ellipse cx="16" cy="16" rx="11" ry="4.2" transform="rotate(150 16 16)" />
        </svg>
      );

    case 'node':
      // Node.js architectural hexagon mark
      return (
        <svg
          viewBox="0 0 32 32"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 3L27 9.5V22.5L16 29L5 22.5V9.5L16 3Z" />
          <path d="M16 12V20M12 14L16 12L20 14M12 18L16 20L20 18" />
        </svg>
      );

    case 'mongodb':
      // MongoDB leaf outline & center spine
      return (
        <svg
          viewBox="0 0 32 32"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 3C16 3 8 10 8 18C8 23 12 28 16 29C20 28 24 23 24 18C24 10 16 3 16 3Z" />
          <path d="M16 3V29" strokeWidth="1.5" />
        </svg>
      );

    case 'webrtc':
      // WebSockets / WebRTC network signaling node mesh
      return (
        <svg
          viewBox="0 0 32 32"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="8" cy="16" r="3.5" />
          <circle cx="24" cy="16" r="3.5" />
          <circle cx="16" cy="7" r="2.5" />
          <circle cx="16" cy="25" r="2.5" />
          <path d="M11.5 16H20.5" />
          <path d="M10.2 13.8L14 9M18 9L21.8 13.8" />
          <path d="M10.2 18.2L14 23M18 23L21.8 18.2" />
        </svg>
      );
  }
}

/**
 * Clean capability icons for the compact Verification Strip
 */
function VerificationIcon({ icon }: { icon: VerificationPillar['icon'] }) {
  switch (icon) {
    case 'jwt':
      return (
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 2L3 5V9.5C3 14 6 17.5 10 18.5C14 17.5 17 14 17 9.5V5L10 2Z" />
          <path d="M8 10L9.5 11.5L12.5 8.5" />
        </svg>
      );

    case 'presence':
      return (
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="5" height="5" rx="1" />
          <rect x="12" y="3" width="5" height="5" rx="1" />
          <rect x="3" y="12" width="5" height="5" rx="1" />
          <path d="M12 12H14V14H12V12ZM14 14H17V17H14V14ZM12 15V17" />
        </svg>
      );

    case 'geofence':
      return (
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 2C7.2 2 5 4.2 5 7C5 11 10 17 10 17C10 17 15 11 15 7C15 4.2 12.8 2 10 2Z" />
          <circle cx="10" cy="7" r="2" />
        </svg>
      );

    case 'evidence':
      return (
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6.5C3 5.7 3.7 5 4.5 5H6.2L7.5 3.5H12.5L13.8 5H15.5C16.3 5 17 5.7 17 6.5V15C17 15.8 16.3 16.5 15.5 16.5H4.5C3.7 16.5 3 15.8 3 15V6.5Z" />
          <circle cx="10" cy="10.8" r="3" />
        </svg>
      );

    case 'storage':
      return (
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 14.5C3.3 14.5 2 13.2 2 11.5C2 10 3.1 8.7 4.6 8.5C5.1 5.9 7.3 4 10 4C13 4 15.5 6.2 15.9 9.1C17.1 9.4 18 10.4 18 11.7C18 13.2 16.8 14.5 15.3 14.5H5Z" />
        </svg>
      );
  }
}

export default function TechnologySection() {
  return (
    <section id="technology" className="section-pad section-subtle">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            Technology
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            A connected architecture for field inspection, verification and real-time monitoring.
          </motion.p>
        </div>

        {/* 2x2 Desktop Architecture Grid */}
        <div className="tech-architecture-grid">
          {technologyCards.map((tech, idx) => (
            <motion.div
              key={tech.id}
              className="tech-arch-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <div className="tech-logo-bubble">
                <TechLogo type={tech.logo} />
              </div>

              <span className="tech-arch-category">{tech.category}</span>
              <h3 className="tech-arch-primary">{tech.primaryTech}</h3>
              <p className="tech-arch-capabilities">{tech.capabilities}</p>
            </motion.div>
          ))}
        </div>

        {/* Compact Technical Verification Strip */}
        <motion.div
          className="tech-verification-strip"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {verificationItems.map((item) => (
            <div key={item.label} className="tech-verification-pillar">
              <div className="tech-verification-icon-wrap">
                <VerificationIcon icon={item.icon} />
              </div>
              <div className="tech-verification-meta">
                <span className="tech-verification-label">{item.label}</span>
                <span className="tech-verification-val">{item.value}</span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
