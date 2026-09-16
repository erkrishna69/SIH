import React, { useState } from 'react';
import { ApiClient, API_BASE_URL } from '../../services/api.client';

interface AdminLoginPageProps {
  onLoginSuccess: (token: string, officer: any) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLoginSuccess }) => {
  const [identifier, setIdentifier] = useState<string>('ADMIN-2026-001');
  const [password, setPassword] = useState<string>('123456');
  const [showPassword, setShowPassword] = useState<boolean>(false);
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
        body: JSON.stringify({ officerId: identifier.trim(), pin: password.trim() }),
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
        setError(data.error || 'Invalid username or password.');
      }
    } catch (err: any) {
      setError('Unable to reach server. Please ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between items-center py-10 px-4 select-none">
      {/* Spacer / Top Header */}
      <div className="w-full flex flex-col items-center pt-4 sm:pt-8">
        {/* Geometric 'N' Logo */}
        <div className="mb-3 flex items-center justify-center">
          <svg
            width="34"
            height="34"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M8 6V26M8 6L24 26M24 6V26"
              stroke="#0F172A"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="text-[22px] font-semibold text-[#0F172A] tracking-tight">
          NIRIKSHAN
        </h1>
        <p className="text-[13px] text-[#64748B] mt-1 font-normal">
          Inspection & Monitoring Platform
        </p>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-[400px] bg-white border border-[#E2E8F0] rounded-xl p-7 sm:p-8 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] my-6">
        <div className="mb-6">
          <h2 className="text-[20px] font-semibold text-[#0F172A] tracking-tight">
            Admin Sign In
          </h2>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Authorized personnel only
          </p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[13px] leading-relaxed">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Email or Username
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin@example.gov.in"
              autoComplete="username"
              className="w-full h-[46px] px-3.5 bg-white border border-[#E2E8F0] rounded-lg text-[14px] text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A] transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full h-[46px] pl-3.5 pr-14 bg-white border border-[#E2E8F0] rounded-lg text-[14px] text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A] transition-colors"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[12px] font-medium text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer select-none"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-[48px] mt-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-medium text-[14px] transition-colors duration-150 disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="pt-2 text-center">
            <p className="text-[11.5px] text-[#64748B] tracking-normal">
              Secure Administrative Access
            </p>
          </div>
        </form>
      </div>

      {/* Footer */}
      <footer className="w-full text-center pb-2 text-[12px] text-[#94A3B8]">
        NIRIKSHAN • Inspection & Monitoring Platform
      </footer>
    </div>
  );
};
