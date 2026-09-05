import React from 'react';
import { InspectionStatus, ViolationStatus, ConnectionStatus } from '../../types/admin.types';

type StatusKey = string;

const statusColorMap: Record<StatusKey, { bg: string; text: string; dot: string; animate?: boolean }> = {
  // Inspection statuses
  SCHEDULED: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-400', dot: 'bg-blue-400' },
  IN_PROGRESS: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400', animate: true },
  COMPLETED: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  CANCELLED: { bg: 'bg-n-elevated border-n-border', text: 'text-n-text-muted', dot: 'bg-n-text-dim' },
  FLAGGED: { bg: 'bg-red-500/10 border-red-500/20', text: 'text-red-400', dot: 'bg-red-400', animate: true },

  // Violation statuses
  REPORTED: { bg: 'bg-orange-500/10 border-orange-500/20', text: 'text-orange-400', dot: 'bg-orange-400', animate: true },
  PENDING: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400' },
  ASSIGNED: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-400', dot: 'bg-blue-400' },
  RESOLVED: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  VERIFIED: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  CLOSED: { bg: 'bg-n-elevated border-n-border', text: 'text-n-text-muted', dot: 'bg-n-text-dim' },

  // Connection statuses
  ONLINE: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400', animate: true },
  AWAY: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400' },
  OFFLINE: { bg: 'bg-n-elevated border-n-border', text: 'text-n-text-muted', dot: 'bg-n-text-dim' },
};

const defaultColors = { bg: 'bg-n-elevated border-n-border', text: 'text-n-text-secondary', dot: 'bg-n-text-muted' };

export const StatusBadge: React.FC<{
  status: InspectionStatus | ViolationStatus | ConnectionStatus | string;
}> = ({ status }) => {
  const s = (status || '').toUpperCase();
  const colors = statusColorMap[s] || defaultColors;

  const formatted = (status || '')
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <span
      role="status"
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-medium border ${colors.bg} ${colors.text}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 flex-shrink-0 ${colors.dot} ${
          colors.animate ? 'animate-pulse-glow' : ''
        }`}
      />
      {formatted}
    </span>
  );
};

const priorityColorMap: Record<string, { bg: string; text: string }> = {
  URGENT: { bg: 'bg-red-500/10 border-red-500/20', text: 'text-red-400' },
  HIGH: { bg: 'bg-orange-500/10 border-orange-500/20', text: 'text-orange-400' },
  NORMAL: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-400' },
  LOW: { bg: 'bg-n-elevated border-n-border', text: 'text-n-text-secondary' },
};

export const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const p = (priority || '').toUpperCase();
  const colors = priorityColorMap[p] || { bg: 'bg-n-elevated border-n-border', text: 'text-n-text-secondary' };

  const formatted = (priority || '')
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-2xs font-semibold border ${colors.bg} ${colors.text}`}
    >
      {formatted}
    </span>
  );
};
