import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { s } from '../../../lib/styleRegistry';

interface StatusBadgeProps {
  type: 'orphan' | 'index' | 'start' | 'end';
  content?: string | number;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, content, className }) => {
  if (type === 'orphan') {
    return (
      <div className={cn(s("editor:status-badge-orphan"), className)}>
        <AlertTriangle size={12} />
        Orphaned Step
      </div>
    );
  }

  if (type === 'index') {
    return (
      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 transition-all", s("editor:status-badge-index"), className)}>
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
