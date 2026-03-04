import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface SettingsBackButtonProps {
  onClick: () => void;
}

export const SettingsBackButton: React.FC<SettingsBackButtonProps> = ({ onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="p-2 -ml-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
      aria-label="Back"
    >
      <ChevronLeft size={20} />
    </button>
  );
};
