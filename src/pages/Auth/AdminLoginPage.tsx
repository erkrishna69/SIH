import React, { useState } from 'react';
import { Shield, KeyRound, UserCheck, AlertCircle, Loader2 } from 'lucide-react';
import { ApiClient } from '../../services/api.client';

interface AdminLoginPageProps {
  onLoginSuccess: (token: string, officer: any) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLoginSuccess }) => {
  const [officerId, setOfficerId] = useState<string>('ADMIN-2026-001');
  const [pin, setPin] = useState<string>('123456');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeError, setShakeError] = useState<boolean>(false);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ officerId: officerId.trim(), pin: pin.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.token) {
        const role = data.officer?.role;
        if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
          triggerError('Access Denied: Officer account does not have admin permissions.');
          return;
        }

        ApiClient.setToken(data.token);
        localStorage.setItem('nirikshan_admin_user', JSON.stringify(data.officer));
        onLoginSuccess(data.token, data.officer);
      } else {
        triggerError(data.error || 'Invalid credentials. Please try again.');
      }
    } catch (err: any) {
      triggerError('Unable to reach server. Please ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const triggerError = (msg: string) => {
    setError(msg);
    setShakeError(true);
    setIsLoading(false);
    setTimeout(() => setShakeError(false), 600);
  };

  return (
    <div className="min-h-screen bg-n-bg text-n-text-primary flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-indigo-600/5 rounded-full blur-3xl" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle, #94A3B8 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <div
        className={`w-full max-w-sm relative z-10 animate-fade-in-up ${
          shakeError ? 'animate-shake' : ''
        }`}
      >
        <div className="bg-n-card border border-n-border rounded-2xl p-8 shadow-modal">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/20 text-blue-400 mb-4 shadow-glow-accent">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-n-text-primary">
              Nirikshan Admin
            </h1>
            <p className="text-xs text-n-text-muted mt-1">
              Director General Command Portal
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/5 border border-red-500/20 flex items-start space-x-2.5 text-xs text-red-400 animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="officer-id" className="block text-xs font-medium text-n-text-secondary mb-1.5">
                Officer ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-n-text-dim">
                  <UserCheck className="w-4 h-4" />
                </div>
                <input
                  id="officer-id"
                  type="text"
                  value={officerId}
                  onChange={(e) => setOfficerId(e.target.value)}
                  placeholder="ADMIN-2026-001"
                  className="w-full pl-9 pr-3 py-2.5 bg-n-surface border border-n-border rounded-lg text-sm text-n-text-primary input-field placeholder-n-text-dim"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pin" className="block text-xs font-medium text-n-text-secondary mb-1.5">
                Security PIN
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-n-text-dim">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••••"
                  maxLength={8}
                  className="w-full pl-9 pr-3 py-2.5 bg-n-surface border border-n-border rounded-lg text-sm text-n-text-primary input-field placeholder-n-text-dim"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-2.5 text-sm flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-n-border text-center">
            <p className="text-xs text-n-text-muted mb-1.5">
              Default: <span className="font-semibold text-n-text-secondary font-mono">ADMIN-2026-001</span> (PIN: 123456)
            </p>
            <button
              type="button"
              onClick={() => {
                setOfficerId('ADMIN-2026-001');
                setPin('123456');
                handleLogin();
              }}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors cursor-pointer"
            >
              Quick Login as DG Sharma →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
