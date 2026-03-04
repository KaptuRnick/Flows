import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface StatusBadgeProps {
  type: 'orphan' | 'index' | 'start' | 'end';
  content?: string | number;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, content, className }) => {
  if (type === 'orphan') {
    return (
      <div className={cn("flex items-center gap-1.5 text-status-error-text text-[10px] font-bold uppercase mb-2 bg-status-error-bg w-fit px-2 py-0.5 rounded-full", className)}>
        <AlertTriangle size={12} />
        Orphaned Step
      </div>
    );
  }

  if (type === 'index') {
    return (
      <div className={cn("w-8 h-8 rounded-full bg-bg-tertiary text-text-tertiary flex items-center justify-center text-sm font-bold border border-border-default shrink-0", className)}>
        {content}
      </div>
    );
  }

  if (type === 'start' || type === 'end') {
    return (
      <div className={cn("font-bold tracking-widest", className)}>
        {type.toUpperCase()}
      </div>
    );
  }

  return null;
};
