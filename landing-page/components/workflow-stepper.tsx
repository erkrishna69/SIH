'use client';

import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { workflowSteps } from '@/lib/content';

export default function WorkflowStepper() {
  const [activeStep, setActiveStep] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Slow, dignified sequential illumination cycle (2.6s per step)
  useEffect(() => {
    if (shouldReduceMotion || isHovered) return;

    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % workflowSteps.length);
    }, 2600);

    return () => clearInterval(interval);
  }, [shouldReduceMotion, isHovered]);

  return (
    <div
      className="workflow-stepper-wrapper"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Desktop Horizontal Stepper */}
      <div className="stepper-desktop">
        {/* Continuous Connecting Line Bar */}
        <div className="stepper-track-bg">
          <motion.div
            className="stepper-track-fill"
            initial={false}
            animate={{
              width: `${(activeStep / (workflowSteps.length - 1)) * 100}%`,
            }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.6,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        </div>

        {/* Step Items */}
        <div className="stepper-steps-row">
          {workflowSteps.map((step, idx) => {
            const isActive = activeStep === idx;
            const isCompleted = activeStep > idx;

            return (
              <button
                key={step.step}
                type="button"
                className={`stepper-node-btn ${isActive ? 'is-active' : ''} ${
                  isCompleted ? 'is-completed' : ''
                }`}
                onClick={() => setActiveStep(idx)}
                aria-label={`Step ${step.step}: ${step.name}`}
              >
                <div className="stepper-node-bubble">
                  {isCompleted ? (
                    <svg
                      className="stepper-check-icon"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
                    </svg>
                  ) : (
                    <span>{step.step}</span>
                  )}
                </div>

                <div className="stepper-node-info">
                  <h3 className="stepper-node-title">{step.name}</h3>
                  <p className="stepper-node-desc">{step.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Stepper */}
      <div className="stepper-mobile">
        <div className="stepper-mobile-track">
          <motion.div
            className="stepper-mobile-track-fill"
            initial={false}
            animate={{
              height: `${(activeStep / (workflowSteps.length - 1)) * 100}%`,
            }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.6,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        </div>

        <div className="stepper-mobile-list">
          {workflowSteps.map((step, idx) => {
            const isActive = activeStep === idx;
            const isCompleted = activeStep > idx;

            return (
              <div
                key={step.step}
                className={`stepper-mobile-item ${isActive ? 'is-active' : ''} ${
                  isCompleted ? 'is-completed' : ''
                }`}
                onClick={() => setActiveStep(idx)}
              >
                <div className="stepper-mobile-node">
                  {isCompleted ? (
                    <svg
                      className="stepper-check-icon"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
                    </svg>
                  ) : (
                    <span>{step.step}</span>
                  )}
                </div>

                <div className="stepper-mobile-content">
                  <h3 className="stepper-mobile-title">{step.name}</h3>
                  <p className="stepper-mobile-desc">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
