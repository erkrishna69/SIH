'use client';

import React, { useState } from 'react';
import { workflowSteps } from '@/lib/content';

/**
 * Connected Operational Process Timeline for "How NIRIKSHAN Works".
 * Features:
 * - 01 Capture, 02 Verify, 03 Inspect, 04 Review, 05 Act
 * - Horizontal connected timeline on desktop with thin connecting lines
 * - Number, small icon, title, category, and one-line explanation
 * - Operational, systematic, and restrained Swiss design
 */
export default function WorkflowStepper() {
  const [activeStep, setActiveStep] = useState<number>(1); // Default to Verify

  const renderStepIcon = (index: number) => {
    switch (index) {
      case 0:
        // 01 Capture / Assignment
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        );
      case 1:
        // 02 Verify / Geofence + QR
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        );
      case 2:
        // 03 Inspect / Checklist
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 11 12 14 22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        );
      case 3:
        // 04 Review / Evidence Seal
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        );
      case 4:
        // 05 Act / Oversight
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="process-timeline-container">
      {/* Desktop Connected Horizontal Timeline */}
      <div className="timeline-horizontal">
        <div className="timeline-track-line" />

        <div className="timeline-steps-grid">
          {workflowSteps.map((step, idx) => {
            const isSelected = activeStep === idx;
            const isCompleted = activeStep > idx;

            return (
              <div
                key={step.step}
                className={`timeline-step-node ${isSelected ? 'selected' : ''} ${isCompleted ? 'completed' : ''}`}
                onClick={() => setActiveStep(idx)}
                role="button"
                tabIndex={0}
                aria-label={`Step ${step.step}: ${step.name}`}
              >
                {/* Step Connector Marker */}
                <div className="step-marker-row">
                  <div className="step-marker">
                    <span className="step-icon-inner">{renderStepIcon(idx)}</span>
                  </div>
                  <span className="step-num font-mono">{step.step}</span>
                </div>

                {/* Step Text Info */}
                <div className="step-info-card">
                  <span className="step-category">{step.category}</span>
                  <h3 className="step-name">{step.name}</h3>
                  <p className="step-desc">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Operational Stage Highlight Box */}
      <div className="timeline-active-callout">
        <div className="callout-header">
          <span className="callout-eyebrow font-mono">ACTIVE OPERATIONAL PHASE · STEP {workflowSteps[activeStep].step}</span>
          <span className="callout-badge">{workflowSteps[activeStep].category}</span>
        </div>
        <div className="callout-body">
          <h4 className="callout-title">{workflowSteps[activeStep].name}: Standard Operating Procedure</h4>
          <p className="callout-desc">{workflowSteps[activeStep].desc}</p>
        </div>
      </div>
    </div>
  );
}
