import React from 'react';
import { Globe } from 'lucide-react';

interface SettingsItemLanguageProps {
  onClick?: () => void;
}

export const SettingsItemLanguage: React.FC<SettingsItemLanguageProps> = ({ onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="flex items-center justify-between p-4 bg-bg-secondary rounded-xl hover:bg-bg-tertiary transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-bg-primary rounded-lg shadow-sm text-text-secondary">
          <Globe size={20} />
        </div>
        <div>
          <h3 className="text-sm font-medium text-text-primary">Language</h3>
          <p className="text-xs text-text-tertiary">English (US)</p>
        </div>
      </div>
    </div>
  );
};
