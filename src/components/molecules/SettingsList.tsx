import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SettingsListItemProps {
  label: string;
  onClick?: () => void;
  children?: React.ReactNode;
}

// Generic Settings Item for navigation or simple display
const SettingsListItem: React.FC<SettingsListItemProps> = ({ label, onClick, children }) => {
  return (
    <button 
      className={cn(
        "flex w-full items-center justify-between p-3 rounded-lg transition-colors group",
        onClick ? "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" : "text-slate-500 cursor-default",
      )}
      onClick={onClick}
      disabled={!onClick}
    >
      <span className="text-sm font-medium">{label}</span>
      {children || (onClick && <ChevronRight size={16} className="text-slate-400 group-hover:text-slate-500 dark:group-hover:text-slate-300" />)}
    </button>
  );
};

interface SettingsListProps {
  onLanguageClick: () => void;
  onPreferencesClick: () => void; // New prop for preferences click
}

export const SettingsList: React.FC<SettingsListProps> = ({ onLanguageClick, onPreferencesClick }) => {
  return (
    <div className="flex flex-col gap-1">
      <SettingsListItem label="Notifications" />
      <SettingsListItem label="Language" onClick={onLanguageClick} />
      <SettingsListItem label="Preferences" onClick={onPreferencesClick} />
    </div>
  );
};
