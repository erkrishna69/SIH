'use client';

import React, { useState } from 'react';
import { faqItems } from '@/lib/content';

/**
 * Minimal, single-column accordion FAQ with thin separators.
 * Max width ~760px, authentic stakeholder questions, no bulky card backgrounds.
 */
export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="section-pad section-faq">
      <div className="container faq-container-constrained">
        {/* Section Header */}
        <div className="section-header text-center">
          <div className="eyebrow-label">OPERATIONAL GOVERNANCE</div>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-subtitle mx-auto">
            Technical and operational clarifications regarding NIRIKSHAN’s field deployment and audit integrity models.
          </p>
        </div>

        {/* Minimal Accordion List */}
        <div className="faq-accordion-list">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            const answerId = `faq-ans-${item.id}`;
            const questionId = `faq-qst-${item.id}`;

            return (
              <div key={item.id} className="faq-accordion-item">
                <button
                  type="button"
                  id={questionId}
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => toggle(idx)}
                  className="faq-accordion-button"
                >
                  <span className="faq-index-number font-mono">{item.id}</span>
                  <span className="faq-question-label">{item.question}</span>
                  <span className="faq-toggle-sign font-mono">
                    {isOpen ? '—' : '+'}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={answerId}
                    role="region"
                    aria-labelledby={questionId}
                    className="faq-answer-container"
                  >
                    <p className="faq-answer-paragraph">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
