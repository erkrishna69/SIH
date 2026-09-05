import React, { useState } from 'react';
import { AlertTriangle, X, ShieldAlert } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Officer } from '../../../types/admin.types';

interface DeactivateOfficerModalProps {
  isOpen: boolean;
  officer: Officer | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeactivateOfficerModal: React.FC<DeactivateOfficerModalProps> = ({
  isOpen,
  officer,
  onClose,
  onSuccess,
}) => {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !officer) return null;

  const hasActiveDuties = (officer.activeTasksCount || 0) > 0;

  const handleDeactivate = async () => {
    if (hasActiveDuties) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await AdminService.deactivateOfficer(officer.id, reason);
      if (!res.success) {
        throw new Error(res.error || 'Failed to deactivate officer.');
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to deactivate officer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0E1522]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-rose-950/60 border border-rose-800/60 text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Deactivate Officer
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs">
              {errorMessage}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-semibold text-white">
              Deactivate {officer.name} ({officer.officerId})?
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              This officer will no longer be able to sign in or receive new inspection assignments. Historical records and signed inspection reports will remain permanently archived.
            </p>
          </div>

          {/* Active assignments guard */}
          {hasActiveDuties ? (
            <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-800/60 text-amber-300 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                Active assignments: {officer.activeTasksCount}
              </div>
              <p className="text-2xs text-amber-300/80 leading-relaxed pl-6">
                These assignments must be reassigned before the account can be deactivated. Please visit the Inspections dispatch console to reassign duties first.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Administrative Reason (Optional)
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Transferred to another department / Leave of absence"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-rose-500 placeholder-slate-600 transition-colors resize-none"
              />
            </div>
          )}

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeactivate}
              disabled={isSubmitting || hasActiveDuties}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-lg shadow-rose-600/20 transition-all flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Deactivating...
                </>
              ) : hasActiveDuties ? (
                'Reassignment Required'
              ) : (
                'Deactivate Officer'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
