import React from 'react';

interface LoadingSkeletonProps {
  type?: 'card' | 'table' | 'text' | 'avatar' | 'kpi';
  rows?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  type = 'card',
  rows = 4,
  className = '',
}) => {
  if (type === 'kpi') {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-n-card border border-n-border rounded-xl p-5"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <div className="skeleton h-3 w-24 rounded" />
                <div className="skeleton h-7 w-16 rounded" />
                <div className="skeleton h-2.5 w-20 rounded mt-1" />
              </div>
              <div className="skeleton w-10 h-10 rounded-lg flex-shrink-0" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className={`bg-n-card border border-n-border rounded-xl overflow-hidden ${className}`}>
        {/* Header */}
        <div className="bg-n-surface border-b border-n-border px-5 py-3 flex gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-3 w-20 rounded" />
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="px-5 py-3.5 flex gap-6 border-b border-n-border/50 last:border-b-0"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            {Array.from({ length: 6 }).map((_, j) => (
              <div
                key={j}
                className={`skeleton h-3 rounded ${j === 0 ? 'w-16' : j === 1 ? 'w-32' : 'w-20'}`}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (type === 'avatar') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <div className="skeleton w-10 h-10 rounded-full" />
        <div className="space-y-1.5">
          <div className="skeleton h-3 w-28 rounded" />
          <div className="skeleton h-2.5 w-20 rounded" />
        </div>
      </div>
    );
  }

  if (type === 'text') {
    return (
      <div className={`space-y-3 ${className}`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className={`skeleton h-3 rounded ${i === rows - 1 ? 'w-3/4' : 'w-full'}`}
            style={{ animationDelay: `${i * 60}ms` }}
          />
        ))}
      </div>
    );
  }

  // Default: card grid
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="bg-n-card border border-n-border rounded-xl p-5 space-y-3"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="skeleton h-4 w-3/4 rounded" />
          <div className="skeleton h-3 w-full rounded" />
          <div className="skeleton h-3 w-5/6 rounded" />
          <div className="flex justify-between items-center pt-2">
            <div className="skeleton h-6 w-16 rounded-full" />
            <div className="skeleton h-6 w-20 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};
