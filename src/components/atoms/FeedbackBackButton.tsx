import React from 'react';
import { X } from 'lucide-react';

interface FeedbackBackButtonProps {
  onClick: () => void;
}

export const FeedbackBackButton: React.FC<FeedbackBackButtonProps> = ({ onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
      aria-label="Close"
    >
      <X size={20} />
    </button>
  );
};
