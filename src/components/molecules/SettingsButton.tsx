import React from 'react';
import { GearIcon } from '../atoms/icons/GearIcon';

interface SettingsButtonProps {
  onClick?: () => void;
}

export const SettingsButton: React.FC<SettingsButtonProps> = ({ onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="p-2.5 rounded-xl hover:bg-slate-100 active:scale-95 transition-all border border-transparent hover:border-slate-200"
      aria-label="Settings"
    >
      <GearIcon />
    </button>
  );
};
