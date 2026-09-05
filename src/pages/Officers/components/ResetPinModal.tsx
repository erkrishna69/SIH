import React, { useState } from 'react';
import { KeyRound, X, Eye, EyeOff, Shuffle, Check, AlertCircle } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Officer } from '../../../types/admin.types';

interface ResetPinModalProps {
  isOpen: boolean;
  officer: Officer | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ResetPinModal: React.FC<ResetPinModalProps> = ({
  isOpen,
  officer,
  onClose,
  onSuccess,
}) => {
  const [newPin, setNewPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !officer) return null;

  const generateRandomPin = () => {
    const random = Math.floor(100000 + Math.random() * 900000).toString();
    setNewPin(random);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPin || newPin.length < 4) {
      setErrorMessage('PIN must be at least 4 digits (6 recommended).');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await AdminService.resetOfficerPin(officer.id, newPin);
      if (!res.success) {
        throw new Error(res.error || 'Failed to reset PIN.');
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to reset PIN.');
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
            <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-n-text-primary tracking-wide">
              Reset Temporary PIN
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
        <form onSubmit={handleReset} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1">
            <p className="text-xs text-n-text-muted">Officer Credentials</p>
            <p className="text-sm font-semibold text-n-text-primary">
              {officer.name}{' '}
              <span className="text-xs font-mono text-n-text-muted font-normal">
                ({officer.officerId})
              </span>
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-n-text-secondary">
                New Temporary 6-Digit PIN
              </label>
              <button
                type="button"
                onClick={generateRandomPin}
                className="text-2xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium transition-colors cursor-pointer"
              >
                <Shuffle className="w-3 h-3" />
                Generate Random
              </button>
            </div>

            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN"
                required
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-sm font-mono tracking-widest focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-n-text-muted hover:text-n-text-primary cursor-pointer"
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-2xs text-n-text-muted leading-relaxed">
              This will update the officer's credential and set <code className="text-blue-300 bg-n-surface px-1 py-0.5 rounded border border-n-border">mustChangePin: true</code>. The officer will be forced to set their permanent personal PIN upon next login.
            </p>
          </div>

          {/* Actions */}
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
              type="submit"
              disabled={isSubmitting}
              className="btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Update Temporary PIN
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
