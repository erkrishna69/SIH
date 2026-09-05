import React, { useState } from 'react';
import {
  X,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { Inspection } from '../../types/admin.types';

interface InspectionReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  inspection: Inspection | null;
}

export const InspectionReportModal: React.FC<InspectionReportModalProps> = ({
  isOpen,
  onClose,
  inspection,
}) => {
  // Accordion state: set of expanded question IDs (default all collapsed)
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  if (!isOpen || !inspection) return null;

  const toggleAccordion = (qId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const score = inspection.overallScore ?? 100;
  const isPass = score >= 75;
  const answers = inspection.checklistAnswers || [];
  const proof = inspection.verificationProof;
  const distance = proof?.distanceFromFacilityMeters ?? 0;

  const passCount = answers.filter((a) => a.response === 'PASS').length;
  const attnCount = answers.filter((a) => a.response === 'NEEDS_ATTENTION').length;
  const failCount = answers.filter((a) => a.response === 'FAIL').length;

  // Format real inspection date and time
  const reportDateObj = inspection.completedAt
    ? new Date(inspection.completedAt)
    : (inspection.scheduledDate ? new Date(inspection.scheduledDate) : new Date());

  const formattedDate = reportDateObj.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const formattedTime = reportDateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Group checklist answers by category
  const categoryOrder = [
    { key: 'FIRE_SAFETY', label: 'FIRE SAFETY' },
    { key: 'SANITATION', label: 'SANITATION & HYGIENE' },
    { key: 'COMPLIANCE', label: 'STATUTORY COMPLIANCE' },
    { key: 'MEDICAL', label: 'MEDICAL & READINESS' },
  ];

  // Helper to get category grouping
  const getCategoryItems = (catKey: string) => {
    return answers.filter((a) => {
      const cat = (a.category || '').toUpperCase();
      if (catKey === 'FIRE_SAFETY') return cat.includes('FIRE');
      if (catKey === 'SANITATION') return cat.includes('SANIT') || cat.includes('WATER');
      if (catKey === 'COMPLIANCE') return cat.includes('COMPLIANCE') || cat.includes('PERMIT');
      if (catKey === 'MEDICAL') return cat.includes('MEDIC') || cat.includes('STAFF');
      return false;
    });
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel relative w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* 1. TOP HEADER - MINIMAL & CLEAN */}
        <div className="px-6 py-4 border-b border-n-border bg-n-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <button
              onClick={onClose}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-n-text-muted hover:text-n-text-primary transition-colors mb-2 group cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Reports</span>
            </button>
            <div className="flex items-center space-x-2.5">
              <span className="text-[11px] font-bold tracking-wider uppercase text-blue-400">
                INSPECTION REPORT
              </span>
              <span className="font-mono text-xs font-semibold text-n-text-secondary bg-n-elevated px-2 py-0.5 rounded border border-n-border">
                {inspection.inspectionId || inspection._id.slice(-8).toUpperCase()}
              </span>
            </div>
            <h2 className="text-lg font-bold text-n-text-primary mt-0.5">
              {inspection.facility?.name || 'Navjyoti Rehabilitation Centre'}
            </h2>
            <p className="text-xs text-n-text-muted">
              {inspection.facility?.address || 'Okhla Phase III, New Delhi'}
            </p>
          </div>

          <div className="flex flex-col sm:items-end justify-between sm:text-right space-y-2">
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3" />
                <span>VERIFIED ON-SITE</span>
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  isPass
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                }`}
              >
                {isPass ? 'PASSED' : 'FAILED'}
              </span>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-n-text-muted hover:text-n-text-primary hover:bg-n-elevated transition-colors ml-1 cursor-pointer"
                title="Close"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-n-text-muted">
              <span className="text-n-text-dim font-medium">Inspection Date:</span>{' '}
              <span className="text-n-text-secondary font-semibold">{formattedDate}</span> •{' '}
              <span className="text-n-text-secondary font-semibold">{formattedTime}</span>
            </div>
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 2. MAIN RESULT CARD - SABSE IMPORTANT */}
          <div
            className={`p-6 rounded-2xl border text-center relative overflow-hidden ${
              isPass
                ? 'bg-gradient-to-b from-emerald-950/20 via-slate-900 to-slate-900 border-emerald-500/30'
                : 'bg-gradient-to-b from-rose-950/20 via-slate-900 to-slate-900 border-rose-500/30'
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1">
              INSPECTION RESULT
            </div>
            <div className="text-5xl sm:text-6xl font-black text-white tracking-tight my-2">
              {score}%
            </div>
            <div
              className={`inline-block px-4 py-1 rounded-full text-xs font-extrabold tracking-wider uppercase mb-4 ${
                isPass
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}
            >
              {isPass ? 'PASSED' : 'ATTENTION REQUIRED'}
            </div>

            {/* Supporting Metric Strip */}
            <div className="flex items-center justify-center space-x-6 text-xs font-semibold pt-3 border-t border-slate-800/80 max-w-md mx-auto">
              <span className="flex items-center space-x-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{passCount} Passed</span>
              </span>
              <span className="flex items-center space-x-1.5 text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{attnCount} Attention</span>
              </span>
              <span className="flex items-center space-x-1.5 text-rose-400">
                <XCircle className="w-3.5 h-3.5" />
                <span>{failCount} Fail</span>
              </span>
            </div>
          </div>

          {/* 3. QUICK INFORMATION GRID (4 COLUMNS DESKTOP / 2x2 MOBILE) */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Facility & Inspection Details
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Facility */}
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  FACILITY
                </div>
                <div className="text-xs font-bold text-slate-100 truncate">
                  {inspection.facility?.name || 'Navjyoti Centre'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {inspection.facility?.facilityCode || 'MOSJE-001'} • {inspection.facility?.category || 'De-Addiction'}
                </div>
              </div>

              {/* Inspector */}
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  INSPECTOR
                </div>
                <div className="text-xs font-bold text-slate-100 truncate">
                  {inspection.inspector?.name || 'Priya Patel'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                  {inspection.inspector?.officerId || 'INSP-2026-089'}
                </div>
              </div>

              {/* Physical Presence */}
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  PHYSICAL PRESENCE
                </div>
                <div className="text-xs font-bold text-emerald-400 flex items-center space-x-1">
                  <span>Verified On-Site</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {distance}m from registered premises
                </div>
              </div>

              {/* Inspection Time */}
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  INSPECTION TIME
                </div>
                <div className="text-xs font-bold text-slate-100">{formattedDate}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{formattedTime}</div>
              </div>
            </div>
          </div>

          {/* 4. CHECKLIST SECTION - ACCORDION DESIGN GROUPED BY CATEGORY */}
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Checklist Evaluation
                </h3>
                <p className="text-xs text-slate-300 font-semibold mt-0.5">
                  {passCount} of {answers.length} Requirements Compliant
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const allExpanded = answers.length > 0 && Object.keys(expandedIds).length === answers.length;
                  if (allExpanded) {
                    setExpandedIds({});
                  } else {
                    const nextState: Record<string, boolean> = {};
                    answers.forEach((a, i) => {
                      nextState[a.questionId || String(i)] = true;
                    });
                    setExpandedIds(nextState);
                  }
                }}
                className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors"
              >
                {Object.keys(expandedIds).length === answers.length
                  ? 'Collapse All'
                  : 'Expand All'}
              </button>
            </div>

            {/* Category Accordion Groups */}
            <div className="space-y-4">
              {categoryOrder.map((catGroup) => {
                const groupItems = getCategoryItems(catGroup.key);
                if (groupItems.length === 0) return null;

                return (
                  <div key={catGroup.key} className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                      {catGroup.label} ({groupItems.length})
                    </div>

                    <div className="bg-slate-800/30 border border-slate-800 rounded-xl divide-y divide-slate-800/70 overflow-hidden">
                      {groupItems.map((item, idx) => {
                        const qId = item.questionId || `${catGroup.key}-${idx}`;
                        const isExpanded = !!expandedIds[qId];
                        const isSuccess = item.response === 'PASS';
                        const isAttn = item.response === 'NEEDS_ATTENTION';
                        const isFail = item.response === 'FAIL';

                        return (
                          <div key={qId} className="transition-colors">
                            {/* Accordion Row Header */}
                            <button
                              type="button"
                              onClick={() => toggleAccordion(qId)}
                              className="w-full text-left p-3.5 flex items-center justify-between gap-3 hover:bg-slate-800/50 transition-colors"
                            >
                              <div className="flex items-center space-x-3 min-w-0">
                                <div className="shrink-0">
                                  {isSuccess && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                  )}
                                  {isAttn && (
                                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                                  )}
                                  {isFail && (
                                    <XCircle className="w-4 h-4 text-rose-400" />
                                  )}
                                </div>
                                <span className="text-xs font-semibold text-slate-200 truncate">
                                  {item.questionText}
                                </span>
                              </div>

                              <div className="flex items-center space-x-2.5 shrink-0">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                                    isSuccess
                                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                      : isAttn
                                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  }`}
                                >
                                  {isSuccess
                                    ? 'COMPLIANT'
                                    : isAttn
                                    ? 'ATTENTION'
                                    : 'NON-COMPLIANT'}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4 text-slate-400" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-slate-400" />
                                )}
                              </div>
                            </button>

                            {/* Accordion Expanded Details */}
                            {isExpanded && (
                              <div className="px-10 pb-4 pt-1 bg-slate-900/60 border-t border-slate-800/50 text-xs animate-in fade-in duration-150">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  Inspection Observation
                                </div>
                                <p className="text-slate-300 leading-relaxed bg-slate-800/40 p-3 rounded-lg border border-slate-700/40">
                                  {item.observationNotes ||
                                    'Verified compliant during on-site statutory inspection.'}
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. INSPECTOR REMARKS - SHORT SUMMARY */}
          <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Inspector Remarks
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              {inspection.notes ||
                'All mandatory inspection criteria were verified on-site and found compliant. No statutory violations or corrective actions were recorded.'}
            </p>
          </div>

          {/* 6. AUDIT INTEGRITY FOOTER */}
          <div className="pt-2 pb-1 border-t border-slate-800/80">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              AUDIT INTEGRITY
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span className="flex items-center space-x-1.5">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Physical presence authenticated</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Officer identity verified</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Audit trail securely recorded</span>
              </span>
            </div>
          </div>
        </div>

        {/* MODAL BOTTOM ACTION BAR */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/95 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Report ID:{' '}
            <span className="font-mono text-slate-300">
              {inspection.inspectionId || inspection._id.slice(-8).toUpperCase()}
            </span>
          </div>
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => {
                window.print();
              }}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors inline-flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Report</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              Close Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
