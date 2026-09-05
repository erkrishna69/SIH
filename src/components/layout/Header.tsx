import React, { useState, useEffect } from 'react';
import { Clock, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { ConnectionState } from '../../hooks/useRealtime';

interface HeaderProps {
  title: string;
  subtitle?: string;
  connectionState: ConnectionState;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  connectionState,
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

  const statusConfig: Record<ConnectionState, { label: string; dotClass: string; icon: any }> = {
    CONNECTED: { label: 'Live', dotClass: 'bg-emerald-400', icon: Wifi },
    CONNECTING: { label: 'Connecting', dotClass: 'bg-amber-400', icon: Loader2 },
    RECONNECTING: { label: 'Reconnecting', dotClass: 'bg-amber-400', icon: Loader2 },
    DISCONNECTED: { label: 'Offline', dotClass: 'bg-n-text-dim', icon: WifiOff },
  };

  const status = statusConfig[connectionState];
  const StatusIcon = status.icon;
  const isAnimating = connectionState === 'CONNECTING' || connectionState === 'RECONNECTING';

  return (
    <header className="h-[60px] glass-heavy px-6 flex items-center justify-between flex-shrink-0 border-b border-n-border/60">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-n-text-primary truncate">
          {title}
        </h2>
        {subtitle && (
          <p className="text-2xs text-n-text-muted truncate mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center space-x-2.5 flex-shrink-0">
        {/* Connection Status */}
        <div
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-colors duration-200 ${
            connectionState === 'CONNECTED'
              ? 'bg-emerald-500/5 border-emerald-500/20'
              : connectionState === 'DISCONNECTED'
              ? 'bg-n-elevated border-n-border'
              : 'bg-amber-500/5 border-amber-500/20'
          }`}
        >
          {connectionState === 'CONNECTED' ? (
            <span className={`w-2 h-2 rounded-full ${status.dotClass} status-dot-pulse`} />
          ) : (
            <StatusIcon
              className={`w-3.5 h-3.5 ${
                connectionState === 'DISCONNECTED' ? 'text-n-text-dim' : 'text-amber-400'
              } ${isAnimating ? 'animate-spin-slow' : ''}`}
            />
          )}
          <span
            className={`text-xs font-medium ${
              connectionState === 'CONNECTED'
                ? 'text-emerald-400'
                : connectionState === 'DISCONNECTED'
                ? 'text-n-text-muted'
                : 'text-amber-400'
            }`}
          >
            {status.label}
          </span>
        </div>

        {/* Clock */}
        <div className="flex items-center space-x-1.5 text-xs text-n-text-secondary bg-n-elevated px-3 py-1.5 rounded-lg border border-n-border font-mono">
          <Clock className="w-3.5 h-3.5 text-n-text-muted" />
          <span>{timeStr}</span>
        </div>
      </div>
    </header>
  );
};
