import React from 'react';
import { InspectionStatus, ViolationStatus, ConnectionStatus } from '../../types/admin.types';

export const StatusBadge: React.FC<{
  status: InspectionStatus | ViolationStatus | ConnectionStatus | string;
}> = ({ status }) => {
  const s = (status || '').toUpperCase();
  const isSolid = s === 'COMPLETED' || s === 'RESOLVED' || s === 'VERIFIED' || s === 'ONLINE';

  // Format status to Title Case (e.g. "In Progress", "Scheduled", "Completed")
  const formatted = (status || '')
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
        isSolid
          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
          : 'bg-slate-800 text-slate-300 border border-slate-700'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          isSolid ? 'bg-emerald-400' : 'bg-slate-400'
        }`}
      />
      {formatted}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const p = (priority || '').toUpperCase();
  const isHigh = p === 'URGENT' || p === 'HIGH';

  const formatted = (priority || '')
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        isHigh
          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
          : 'bg-slate-800 text-slate-300 border border-slate-700'
      }`}
    >
      {formatted}
    </span>
  );
};
