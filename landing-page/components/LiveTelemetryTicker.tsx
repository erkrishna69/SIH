'use client';

import React, { useState, useEffect } from 'react';

/**
 * Live Technical Telemetry Ticker
 * Gives an immediate sense of active, living digital infrastructure.
 */
export default function LiveTelemetryTicker() {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'Asia/Kolkata',
        }) + ' IST'
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const telemetryFeeds = [
    { tag: 'DISPATCH', text: 'INSP-2026-089 ACTIVE AT FACILITY MOSJE-001 (OKHLA III)' },
    { tag: 'GEOFENCE', text: 'GPS LOCK: 28.5577° N, 77.3745° E (ACC: 3.2m · 14m FROM CENTER)' },
    { tag: 'PREMISES QR', text: 'TOKEN NIRIKSHAN:MOSJE-001:v1 VERIFIED ON-SITE' },
    { tag: 'AUDIT SEAL', text: 'SHA-256 HASH GENERATED · 10/10 STATUTORY CRITERIA PASS' },
    { tag: 'CENTRAL HQ', text: '142 FIELD AUDITS ACTIVE ACROSS 18 STATE ZONES' },
    { tag: 'WEBRTC FEED', text: 'CCTV GATEWAY SECURE · FPS: 30 · BANDWIDTH: 1.8 Mbps' },
  ];

  return (
    <div className="telemetry-bar-shell">
      <div className="container telemetry-container">
        <div className="telemetry-badge">
          <span className="telemetry-ping" />
          <span className="telemetry-badge-text font-mono">LIVE TELEMETRY STREAM</span>
          <span className="telemetry-time font-mono">{currentTime || '14:07:45 IST'}</span>
        </div>

        <div className="telemetry-marquee-wrapper">
          <div className="telemetry-marquee-track">
            {telemetryFeeds.concat(telemetryFeeds).map((feed, idx) => (
              <div key={idx} className="telemetry-item">
                <span className="telemetry-tag font-mono">{feed.tag}</span>
                <span className="telemetry-val">{feed.text}</span>
                <span className="telemetry-divider font-mono">/</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
