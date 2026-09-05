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
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-n-border bg-n-surface">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-n-text-primary tracking-wide">
              Deactivate Officer
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-n-text-muted hover:text-n-text-primary hover:bg-n-elevated transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs animate-fade-in">
              {errorMessage}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-semibold text-n-text-primary">
              Deactivate {officer.name} ({officer.officerId})?
            </p>
            <p className="text-xs text-n-text-muted leading-relaxed">
              This officer will no longer be able to sign in or receive new inspection assignments. Historical records and signed inspection reports will remain permanently archived.
            </p>
          </div>

          {/* Active assignments guard */}
          {hasActiveDuties ? (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs space-y-1.5 animate-fade-in">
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
              <label className="text-xs font-semibold text-n-text-secondary">
                Administrative Reason (Optional)
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Transferred to another department / Leave of absence"
                className="w-full px-3.5 py-2 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-xs focus:outline-none focus:border-red-500 placeholder-n-text-dim input-field transition-colors resize-none"
              />
            </div>
          )}

          {/* Action buttons */}
          <div className="pt-3 border-t border-n-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium text-n-text-secondary hover:bg-n-elevated hover:text-n-text-primary transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeactivate}
              disabled={isSubmitting || hasActiveDuties}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-lg shadow-red-600/20 transition-all flex items-center gap-2 cursor-pointer"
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
