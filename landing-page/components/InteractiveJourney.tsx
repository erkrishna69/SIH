'use client';

import React, { useState } from 'react';

interface ChecklistItemState {
  id: string;
  title: string;
  category: string;
  status: 'pass' | 'attention' | 'fail';
}

export default function InteractiveJourney() {
  const [activeStep, setActiveStep] = useState<number>(0);

  // Interactive Checklist State for Step 3
  const [checklistItems, setChecklistItems] = useState<ChecklistItemState[]>([
    { id: 'c1', title: 'Emergency fire exit unlocked & clear', category: 'FIRE SAFETY', status: 'pass' },
    { id: 'c2', title: 'Clean drinking water & working toilets', category: 'HEALTH & HYGIENE', status: 'pass' },
    { id: 'c3', title: 'First aid medical supplies fully stocked', category: 'MEDICAL CARE', status: 'attention' },
    { id: 'c4', title: 'Daily attendance register physically verified', category: 'RECORDS', status: 'pass' },
  ]);

  const updateItemStatus = (id: string, newStatus: 'pass' | 'attention' | 'fail') => {
    setChecklistItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  // Calculate live compliance score
  const totalScore = checklistItems.reduce((acc, item) => {
    if (item.status === 'pass') return acc + 25;
    if (item.status === 'attention') return acc + 15;
    return acc + 0;
  }, 0);

  const steps = [
    { num: '01', title: 'Sign In', badge: 'PHONE LOCK' },
    { num: '02', title: 'Location Lock', badge: '150m GPS' },
    { num: '03', title: 'Checklist', badge: 'INTERACTIVE' },
    { num: '04', title: 'Photo Proof', badge: 'LIVE CAMERA' },
    { num: '05', title: 'Instant Report', badge: 'ZERO DELAY' },
  ];

  return (
    <section id="how-it-works" className="section-pad section-journey">
      <div className="container">
        {/* Section Header */}
        <div className="section-header text-center">
          <div className="eyebrow-label">HOW NIRIKSHAN WORKS</div>
          <h2 className="section-title">See How an Inspection Works in Real Life</h2>
          <p className="section-subtitle mx-auto">
            Click through the 5 steps below to experience how NIRIKSHAN prevents ghost visits, eliminates fake photos, and speeds up public reporting.
          </p>
        </div>

        {/* Clean Step Tabs */}
        <div className="flex items-center justify-center gap-2 mb-8 overflow-x-auto pb-2">
          {steps.map((s, idx) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all flex items-center gap-2 whitespace-nowrap ${
                activeStep === idx
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${activeStep === idx ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {s.num}
              </span>
              <span>{s.title}</span>
            </button>
          ))}
        </div>

        {/* Main Clean Interactive Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 md:p-8 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* LEFT COLUMN: INTERACTIVE VISUAL */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
              {/* STEP 01: SIGN IN */}
              {activeStep === 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                      VM
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">Insp. Vikram Malhotra</div>
                      <div className="text-xs text-slate-500 font-mono">GOVT. ID: DL-IND-9012</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg">
                      <span className="text-slate-600">Registered Phone</span>
                      <span className="font-semibold text-slate-900">Samsung A54 (#09B3)</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg">
                      <span className="text-slate-600">Device Lock</span>
                      <span className="font-semibold text-emerald-600">✓ VERIFIED OFFICIAL PHONE</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg">
                      <span className="text-slate-600">Fake GPS Detection</span>
                      <span className="font-semibold text-emerald-600">✓ ZERO CHEATING DETECTED</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 02: 150M LOCATION LOCK */}
              {activeStep === 1 && (
                <div className="text-center space-y-3">
                  <div className="relative w-36 h-36 mx-auto rounded-full border border-blue-200 bg-white flex items-center justify-center">
                    <div className="absolute inset-3 rounded-full border border-blue-100" />
                    <div className="absolute inset-8 rounded-full border border-blue-100" />
                    {/* Facility Center */}
                    <div className="w-3 h-3 rounded-full bg-blue-600" />
                    {/* Officer Ping */}
                    <div className="absolute top-10 right-10 flex items-center justify-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 relative" />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-left">
                    <div className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded">
                      <span className="text-slate-600">Distance from building:</span>
                      <span className="font-bold text-emerald-600">14.2m (Inside 150m)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded">
                      <span className="text-slate-600">Wall QR Code Scan:</span>
                      <span className="font-bold text-emerald-600">✓ CONFIRMED ON SITE</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded">
                      <span className="text-slate-600">Inspection Status:</span>
                      <span className="font-bold text-blue-600">UNLOCKED FOR AUDIT</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 03: CHECKLIST SANDBOX */}
              {activeStep === 2 && (
                <div className="space-y-3">
                  {/* Live Score Dial */}
                  <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg">
                    <div>
                      <div className="text-[11px] text-slate-500 font-mono">LIVE SAFETY SCORE</div>
                      <div className="text-xs font-semibold text-slate-900 mt-0.5">
                        {totalScore >= 80 ? '✅ PASSED' : '⚠️ ATTENTION NEEDED'}
                      </div>
                    </div>
                    <div className="text-2xl font-bold font-mono text-blue-600">
                      {totalScore}<span className="text-xs text-slate-400 font-normal"> / 100</span>
                    </div>
                  </div>

                  {/* Interactive Checklist Buttons */}
                  <div className="space-y-2">
                    {checklistItems.map((item) => (
                      <div key={item.id} className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-800 font-medium">{item.title}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateItemStatus(item.id, 'pass')}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              item.status === 'pass'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            Pass
                          </button>
                          <button
                            type="button"
                            onClick={() => updateItemStatus(item.id, 'attention')}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              item.status === 'attention'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            Attn
                          </button>
                          <button
                            type="button"
                            onClick={() => updateItemStatus(item.id, 'fail')}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              item.status === 'fail'
                                ? 'bg-red-600 text-white border-red-600'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            Fail
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-center text-[11px] text-slate-500 italic">
                    Tap Pass, Attn, or Fail above to see the score change in real time.
                  </div>
                </div>
              )}

              {/* STEP 04: TAMPER-PROOF PHOTO */}
              {activeStep === 3 && (
                <div className="space-y-3">
                  <div className="relative rounded-lg overflow-hidden border border-slate-200">
                    <img src="/hero-inspection.jpg" alt="Inspection proof" className="w-full h-44 object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-3 text-white">
                      <div className="text-xs font-bold flex items-center justify-between">
                        <span>LIVE CAMERA CAPTURE</span>
                        <span className="text-emerald-400 font-mono text-[11px]">17 Sep 2026 · 14:15 IST</span>
                      </div>
                      <div className="text-[10px] text-slate-300 font-mono mt-0.5">
                        📍 28.55775° N, 77.37453° E (Delhi Center)
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-white border border-slate-200 rounded-lg text-xs space-y-1">
                    <div className="text-slate-600 font-medium">✓ Hard-stamped date, time & GPS coordinates</div>
                    <div className="text-slate-600 font-medium">✓ Phone gallery & WhatsApp upload permanently blocked</div>
                  </div>
                </div>
              )}

              {/* STEP 05: INSTANT REPORT */}
              {activeStep === 4 && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between">
                    <div>
                      <div className="font-bold text-emerald-800">Inspection Delivered to Head Office</div>
                      <div className="text-emerald-600 text-[11px]">Sync completed in 0.4 seconds</div>
                    </div>
                    <span className="text-xl">⚡</span>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Facility:</span>
                      <span className="font-semibold text-slate-900">Govt. Primary Health Centre #4</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Official Score:</span>
                      <span className="font-bold text-emerald-600">94 / 100 PASS</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Photos Attached:</span>
                      <span className="font-semibold text-slate-900">4 Tamper-Proof Photos</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Presence Proof:</span>
                      <span className="font-semibold text-emerald-600">100% Verified (14m GPS)</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 text-center">
                    Supervisor dashboard receives alerts immediately if any hazard fails.
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: SIMPLE EXPLANATION */}
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-mono font-bold text-blue-600 uppercase tracking-wider">
                  STEP 0{activeStep + 1} OF 05
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  {activeStep === 0 && 'Only the Real Officer Can Log In'}
                  {activeStep === 1 && 'Proving the Officer is Really on Site'}
                  {activeStep === 2 && 'One-Tap Standard Safety Checklist'}
                  {activeStep === 3 && 'Tamper-Proof Live Photo Evidence'}
                  {activeStep === 4 && 'Instant Delivery to Head Office'}
                </h3>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {activeStep === 0 &&
                  'The app binds to the officer’s specific government phone. Nobody can share passwords or send an unauthorized replacement.'}
                {activeStep === 1 &&
                  'The inspection checklist will not open until satellite GPS confirms the officer is within 150 meters and scans the wall QR code.'}
                {activeStep === 2 &&
                  'No messy paperwork or guesswork. The officer taps Pass, Needs Attention, or Fail. The compliance score is calculated automatically.'}
                {activeStep === 3 &&
                  'Photos must be captured live inside the app camera. Exact date, time, and coordinates are watermarked on the photo so old pictures cannot be reused.'}
                {activeStep === 4 &&
                  'The completed report is delivered to headquarters in seconds over mobile data, replacing weeks of waiting for physical mail.'}
              </p>

              {/* 3 Simple Checkmark Bullets */}
              <div className="space-y-2 text-xs text-slate-700">
                {activeStep === 0 && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Locked strictly to registered government phone hardware</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>No password sharing or sending proxy inspectors</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Blocks fake GPS and computer simulation software</span>
                    </div>
                  </>
                )}

                {activeStep === 1 && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Must be physically standing within 150 meters of the door</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Requires scanning the facility’s unique wall QR code</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Impossible to submit inspection reports from home</span>
                    </div>
                  </>
                )}

                {activeStep === 2 && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Fair and identical evaluation standards for every building</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Computer calculates the grade automatically—no personal bias</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Works 100% offline in underground basements with zero signal</span>
                    </div>
                  </>
                )}

                {activeStep === 3 && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Photos can only be taken inside the official app camera</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Permanent GPS and time watermark stamped directly on image</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Gallery uploads and WhatsApp images are permanently blocked</span>
                    </div>
                  </>
                )}

                {activeStep === 4 && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Delivered to district supervisors in seconds, not weeks</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Urgent safety violations trigger instant red-flag alerts</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Permanent tamper-proof digital seal prevents altering scores</span>
                    </div>
                  </>
                )}
              </div>

              {/* Navigation Action Button */}
              <div className="pt-2">
                {activeStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setActiveStep((prev) => prev + 1)}
                    className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                  >
                    <span>Next: {steps[activeStep + 1].title}</span>
                    <span>→</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveStep(0)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                  >
                    <span>↺ Restart Inspection Tour</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
