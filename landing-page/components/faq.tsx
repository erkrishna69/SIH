'use client';

import { useState } from 'react';
import { faqItems } from '@/lib/content';
import { Icon } from './icon';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="section-pad">
      <div className="container faq-container">
        <div className="section-header faq-header">
          <h2>Frequently Asked Questions</h2>
        </div>

        <div className="faq-list">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            const answerId = `faq-answer-${item.id}`;
            const questionId = `faq-question-${item.id}`;

            return (
              <div
                key={item.id}
                className="faq-item"
                data-open={isOpen ? 'true' : 'false'}
              >
                <button
                  type="button"
                  id={questionId}
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => toggle(idx)}
                  className="faq-question"
                >
                  <span className="faq-question-text">{item.question}</span>
                  <span className="faq-icon" aria-hidden="true">
                    <Icon name="chevronDown" size={18} />
                  </span>
                </button>

                <div
                  id={answerId}
                  role="region"
                  aria-labelledby={questionId}
                  className="faq-answer-wrapper"
                >
                  <div className="faq-answer-inner">
                    <p className="faq-answer-text">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
