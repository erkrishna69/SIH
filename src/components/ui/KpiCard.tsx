import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'primary' | 'danger' | 'warning' | 'success';
}

const variantStyles: Record<string, { iconBg: string; iconText: string; glowClass: string }> = {
  primary: {
    iconBg: 'bg-blue-500/10 border-blue-500/20',
    iconText: 'text-blue-400',
    glowClass: 'hover:border-glow-accent',
  },
  danger: {
    iconBg: 'bg-red-500/10 border-red-500/20',
    iconText: 'text-red-400',
    glowClass: 'hover:border-glow-danger',
  },
  warning: {
    iconBg: 'bg-amber-500/10 border-amber-500/20',
    iconText: 'text-amber-400',
    glowClass: 'hover:border-glow-warning',
  },
  success: {
    iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    iconText: 'text-emerald-400',
    glowClass: 'hover:border-glow-success',
  },
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'primary',
}) => {
  const style = variantStyles[variant] || variantStyles.primary;

  return (
    <div
      className={`bg-n-card border border-n-border rounded-xl p-5 shadow-card hover:shadow-card-hover hover-lift transition-all duration-200 ${style.glowClass}`}
    >
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-n-text-muted mb-1 truncate">
            {title}
          </p>
          <p className="text-2xl font-bold text-n-text-primary tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="text-2xs text-n-text-dim mt-1 truncate">
              {subtitle}
            </p>
          )}
        </div>
        <div
          className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${style.iconBg}`}
        >
          <Icon className={`w-5 h-5 ${style.iconText}`} />
        </div>
      </div>
    </div>
  );
};
