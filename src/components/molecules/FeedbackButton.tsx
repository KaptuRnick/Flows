import React from 'react';
import { LightbulbIcon } from '../atoms/icons/LightbulbIcon';

interface FeedbackButtonProps {
  onClick?: () => void;
}

export const FeedbackButton: React.FC<FeedbackButtonProps> = ({ onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="p-2.5 rounded-xl hover:bg-slate-100 active:scale-95 transition-all border border-transparent hover:border-slate-200"
      aria-label="Feedback"
    >
      <LightbulbIcon />
    </button>
  );
};
