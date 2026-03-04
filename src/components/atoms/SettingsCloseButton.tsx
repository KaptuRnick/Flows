import React from 'react';
import { X } from 'lucide-react';

interface SettingsCloseButtonProps {
  onClick: () => void;
}

export const SettingsCloseButton: React.FC<SettingsCloseButtonProps> = ({ onClick }) => {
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
