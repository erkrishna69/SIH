import React from 'react';
import { LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-6 animate-fade-in ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-n-elevated border border-n-border flex items-center justify-center text-n-text-muted mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-sm font-semibold text-n-text-primary mb-1">
        {title}
      </h4>
      {description && (
        <p className="text-xs text-n-text-muted text-center max-w-xs leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="btn-primary text-xs mt-4 px-4 py-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
