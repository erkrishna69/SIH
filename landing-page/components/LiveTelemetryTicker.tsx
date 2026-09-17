'use client';

import React, { useState, useEffect } from 'react';

/**
 * Live Telemetry Ticker
 * Real-time updates showing what is happening across the inspection network in plain English.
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
    { tag: '📍 OFFICER ON SITE', text: 'Insp. V. Malhotra arrived at South-East Delhi Center (14m from entrance)' },
    { tag: '✅ LOCATION VERIFIED', text: 'Satellite GPS confirmed inside 150m boundary · Zero fake GPS apps detected' },
    { tag: '📷 REAL PHOTOS ONLY', text: '4 Photos stamped with live GPS coordinates, date & time' },
    { tag: '📊 SCORE CALCULATED', text: 'Facility scored 94/100 · Fire safety & cleanliness approved' },
    { tag: '⚡ ZERO DELAY', text: 'Full audit report delivered to State Ministry in 38 milliseconds' },
    { tag: '📹 LIVE CAMERAS', text: 'Entrance & corridor security cameras streaming to supervisor console' },
    { tag: '🌐 ACTIVE TODAY', text: '142 field inspections underway across 18 districts' },
  ];

  return (
    <div className="telemetry-bar-shell">
      <div className="container telemetry-container">
        <div className="telemetry-badge">
          <span className="telemetry-ping" />
          <span className="telemetry-badge-text font-mono">LIVE NETWORK UPDATES</span>
          <span className="telemetry-time font-mono">{currentTime || '14:15:00 IST'}</span>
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

