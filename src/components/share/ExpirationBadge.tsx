import React from 'react';
import { Clock } from 'lucide-react';

export const ExpirationBadge: React.FC = () => {
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-amber-100 text-amber-800 rounded-md text-xs font-medium border border-amber-200">
      <Clock className="w-3 h-3" />
      <span>Expires in 24h</span>
    </div>
  );
};
