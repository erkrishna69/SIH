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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0E1522]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-indigo-950/60 border border-indigo-800/60 text-indigo-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Reset Temporary PIN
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
        <form onSubmit={handleReset} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1">
            <p className="text-xs text-slate-400">Officer Credentials</p>
            <p className="text-sm font-semibold text-white">
              {officer.name}{' '}
              <span className="text-xs font-mono text-slate-400 font-normal">
                ({officer.officerId})
              </span>
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">
                New Temporary 6-Digit PIN
              </label>
              <button
                type="button"
                onClick={generateRandomPin}
                className="text-2xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium transition-colors"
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
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm font-mono tracking-widest focus:outline-none focus:border-indigo-500 placeholder-slate-600 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-2xs text-slate-400 leading-relaxed">
              This will update the officer's credential and set <code className="text-indigo-300">mustChangePin: true</code>. The officer will be forced to set their permanent personal PIN upon next login.
            </p>
          </div>

          {/* Actions */}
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
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5"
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
