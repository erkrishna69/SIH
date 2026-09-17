'use client';

import React, { useState, useEffect } from 'react';

type ConsoleTab = 'audit' | 'cctv' | 'radar';

export default function HeroPreview() {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('audit');
  const [selectedCam, setSelectedCam] = useState<string>('/videos/cam1.webm');
  const [currentTime, setCurrentTime] = useState<string>('14:15:08');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hero-preview-container">
      {/* Console Frame */}
      <div className="console-window">
        {/* Top Header & Tab Controls */}
        <div className="console-header">
          <div className="console-controls">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>

          {/* Interactive Mode Tabs */}
          <div className="console-mode-tabs">
            <button
              type="button"
              className={`console-tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
              onClick={() => setActiveTab('audit')}
            >
              <span>📋 Inspection Card</span>
            </button>

            <button
              type="button"
              className={`console-tab-btn ${activeTab === 'cctv' ? 'active' : ''}`}
              onClick={() => setActiveTab('cctv')}
            >
              <span>📹 Live Camera</span>
            </button>

            <button
              type="button"
              className={`console-tab-btn ${activeTab === 'radar' ? 'active' : ''}`}
              onClick={() => setActiveTab('radar')}
            >
              <span>📍 150m Radar</span>
            </button>
          </div>

          <div className="console-status-pill">
            <span className="status-ping" />
            <span>LIVE</span>
          </div>
        </div>

        {/* Console Body */}
        <div className="console-body p-4">
          {/* TAB 1: CLEAN INSPECTION CARD */}
          {activeTab === 'audit' && (
            <div className="clean-hero-card">
              {/* Facility Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                <div>
                  <div className="font-semibold text-slate-900 text-sm">Govt. Primary Health Centre #4</div>
                  <div className="text-xs text-slate-500">Officer: Vikram Malhotra · {currentTime} IST</div>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Verified on Site</span>
                </div>
              </div>

              {/* 3 Metrics Chips */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <div className="text-[10px] text-slate-500 font-mono">DISTANCE</div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5">14m (&lt;150m)</div>
                </div>
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
                  <div className="text-[10px] text-emerald-600 font-mono">SAFETY SCORE</div>
                  <div className="text-xs font-bold text-emerald-700 mt-0.5">94 / 100 PASS</div>
                </div>
                <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg text-center">
                  <div className="text-[10px] text-blue-600 font-mono">DELIVERY</div>
                  <div className="text-xs font-bold text-blue-700 mt-0.5">Instant Sync</div>
                </div>
              </div>

              {/* 2-Column Checklist & Photo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-md text-xs">
                    <span className="text-slate-800 font-medium">✓ Emergency Fire Exit Clear</span>
                    <span className="text-emerald-600 font-bold">PASS</span>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-md text-xs">
                    <span className="text-slate-800 font-medium">✓ Clean Drinking Water</span>
                    <span className="text-emerald-600 font-bold">PASS</span>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-md text-xs">
                    <span className="text-slate-800 font-medium">✓ First Aid Kit Stocked</span>
                    <span className="text-emerald-600 font-bold">PASS</span>
                  </div>
                </div>

                <div className="relative rounded-lg overflow-hidden border border-slate-200">
                  <img src="/hero-inspection.jpg" alt="Live Inspection Photo" className="w-full h-28 object-cover" />
                  <div className="absolute bottom-1.5 left-1.5 right-1.5 bg-slate-900/80 backdrop-blur-sm text-white px-2 py-1 rounded text-[10px] flex items-center justify-between font-mono">
                    <span>📷 Live Photo Proof</span>
                    <span className="text-emerald-400">GPS Stamped</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE CCTV */}
          {activeTab === 'cctv' && (
            <div className="clean-cctv-view">
              <div className="relative rounded-lg overflow-hidden bg-slate-900 aspect-video">
                <video
                  key={selectedCam}
                  src={selectedCam}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="cctv-osd-bottom">
                  <div className="font-mono text-xs text-slate-300">
                    PURPOSE: SUPERVISORS CAN VERIFY ON-SITE ACTIVITY REMOTELY
                  </div>
                  <div className="font-mono text-xs text-slate-300">
                    STREAM QUALITY: HD 1080p
                  </div>
                </div>
              </div>

              {/* Camera Switcher Strip */}
              <div className="cctv-cam-selector-strip">
                <span className="font-mono text-xs text-slate-500 mr-2">CHOOSE CAMERA VIEW:</span>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam1') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam1.webm')}
                >
                  Camera 1: Main Entrance
                </button>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam2') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam2.mp4')}
                >
                  Camera 2: Hallway Corridor
                </button>
                <button
                  type="button"
                  className={`cam-switch-btn ${selectedCam.includes('cam3') ? 'active' : ''}`}
                  onClick={() => setSelectedCam('/videos/cam3.mp4')}
                >
                  Camera 3: Gate 1
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: 150M GEO-RADAR */}
          {activeTab === 'radar' && (
            <div className="clean-radar-card p-4 text-center">
              <div className="relative w-36 h-36 mx-auto rounded-full border border-blue-200 bg-slate-50 flex items-center justify-center mb-3">
                <div className="absolute inset-3 rounded-full border border-blue-100" />
                <div className="absolute inset-8 rounded-full border border-blue-100" />
                {/* Center Target */}
                <div className="w-3 h-3 rounded-full bg-blue-600" title="Facility" />
                {/* Officer Dot */}
                <div className="absolute top-10 right-10 flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 relative" />
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Officer is 14.2m away · Inside 150m Limit</span>
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                The inspection form only unlocks when satellite GPS confirms the officer is on site. If the officer leaves the premises, the form locks automatically.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

