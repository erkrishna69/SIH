import React, { useState } from 'react';
import { Shield, KeyRound, UserCheck, AlertCircle } from 'lucide-react';
import { ApiClient, API_BASE_URL } from '../../services/api.client';

interface AdminLoginPageProps {
  onLoginSuccess: (token: string, officer: any) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLoginSuccess }) => {
  const [officerId, setOfficerId] = useState<string>('ADMIN-2026-001');
  const [pin, setPin] = useState<string>('123456');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ officerId: officerId.trim(), pin: pin.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.token) {
        const role = data.officer?.role;
        if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
          setError('Access Denied: Officer account does not have admin permissions.');
          setIsLoading(false);
          return;
        }

        ApiClient.setToken(data.token);
        localStorage.setItem('nirikshan_admin_user', JSON.stringify(data.officer));
        onLoginSuccess(data.token, data.officer);
      } else {
        setError(data.error || 'Invalid credentials. Please try again.');
      }
    } catch (err: any) {
      setError('Unable to reach server. Please ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#111827] border border-slate-800 rounded-xl p-8 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#0B0F17] border border-slate-800 p-2 mb-3 shadow-inner">
            <img src="/favicon.png" alt="NIRIKSHAN" className="w-8 h-8 rounded-lg object-contain" />
          </div>
          <h1 className="text-xl font-bold text-white">
            Nirikshan Admin
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Sign in to access admin portal
          </p>
        </div>

        {/* Error Alert Card */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-950/40 border border-rose-800/60 flex items-start space-x-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Officer ID
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <UserCheck className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={officerId}
                onChange={(e) => setOfficerId(e.target.value)}
                placeholder="ADMIN-2026-001"
                className="w-full pl-9 pr-3 py-2 bg-[#0B0F17] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Security PIN
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="123456"
                maxLength={8}
                className="w-full pl-9 pr-3 py-2 bg-[#0B0F17] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-600 text-white font-medium text-sm shadow-sm transition-colors duration-150 disabled:opacity-60"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-400 mb-1.5">
            Default: <span className="font-semibold text-slate-200">ADMIN-2026-001</span> (PIN: 123456)
          </p>
          <button
            type="button"
            onClick={() => {
              setOfficerId('ADMIN-2026-001');
              setPin('123456');
              handleLogin();
            }}
            className="text-xs text-slate-300 hover:text-white hover:underline font-medium"
          >
            Login as DG Sharma →
          </button>
        </div>
      </div>
    </div>
  );
};
