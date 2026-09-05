import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  isRealtimeConnected: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  isRealtimeConnected,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }) + ' IST'
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 bg-[#111827] border-b border-slate-800 px-6 flex items-center justify-between flex-shrink-0">
      <div>
        <h2 className="text-base font-semibold text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-slate-400">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center space-x-3">
        {/* Real-time Status */}
        <div className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700">
          <span
            className={`w-2 h-2 rounded-full ${
              isRealtimeConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
            }`}
          />
          <span className="text-xs font-medium text-slate-200">
            {isRealtimeConnected ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Current Time */}
        <div className="flex items-center space-x-1.5 text-xs text-slate-300 bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-slate-700">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{timeStr}</span>
        </div>
      </div>
    </header>
  );
};
