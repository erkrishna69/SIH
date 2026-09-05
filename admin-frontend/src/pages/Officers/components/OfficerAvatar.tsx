import React, { useState } from 'react';
import { OfficerAvatar as OfficerAvatarType } from '../../../types/admin.types';

interface OfficerAvatarProps {
  name: string;
  avatar?: OfficerAvatarType | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const PALETTES = [
  'bg-indigo-950/70 text-indigo-300 border-indigo-700/50',
  'bg-emerald-950/70 text-emerald-300 border-emerald-700/50',
  'bg-cyan-950/70 text-cyan-300 border-cyan-700/50',
  'bg-amber-950/70 text-amber-300 border-amber-700/50',
  'bg-violet-950/70 text-violet-300 border-violet-700/50',
  'bg-rose-950/70 text-rose-300 border-rose-700/50',
  'bg-teal-950/70 text-teal-300 border-teal-700/50',
  'bg-blue-950/70 text-blue-300 border-blue-700/50',
];

const SIZE_CLASSES = {
  xs: 'w-7 h-7 text-2xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base font-semibold',
  xl: 'w-20 h-20 text-xl font-bold',
};

export const OfficerAvatar: React.FC<OfficerAvatarProps> = ({
  name,
  avatar,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  // Compute initials (e.g. Priya Patel -> PP, Amit -> AM)
  const getInitials = (fullName: string): string => {
    if (!fullName || typeof fullName !== 'string') return 'OF';
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    if (parts.length === 1 && parts[0].length >= 2) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0]?.[0] || 'O').toUpperCase();
  };

  // Deterministic color palette index
  const getPaletteIndex = (fullName: string): number => {
    let hash = 0;
    for (let i = 0; i < fullName.length; i++) {
      hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % PALETTES.length;
  };

  const initials = getInitials(name);
  const palette = PALETTES[getPaletteIndex(name)];
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (avatar?.url && !imgError) {
    return (
      <div
        className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 border border-slate-700/80 shadow-inner bg-slate-900 ${sizeClass} ${className}`}
      >
        <img
          src={avatar.url}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-bold uppercase tracking-wider shrink-0 border shadow-sm select-none ${palette} ${sizeClass} ${className}`}
      title={name}
    >
      {initials}
    </div>
  );
};
