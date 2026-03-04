import React from 'react';
import { Check } from 'lucide-react';

interface LanguageOptionProps {
  code: string;
  name: string;
  flag: string;
  isSelected: boolean;
  onSelect: (code: string) => void;
}

export const LanguageOption: React.FC<LanguageOptionProps> = ({ code, name, flag, isSelected, onSelect }) => {
  return (
    <button
      onClick={() => onSelect(code)}
      className={`w-full flex items-center justify-between p-3 rounded-xl transition-all border ${
        isSelected 
          ? 'bg-bg-secondary border-border-default ring-1 ring-border-default' 
          : 'bg-bg-primary border-transparent hover:bg-bg-secondary hover:border-border-hover'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="text-xl leading-none" role="img" aria-label={name}>{flag}</span>
        <div className="text-left">
          <h3 className={`text-sm font-medium leading-tight ${isSelected ? 'text-text-primary' : 'text-text-tertiary'}`}>
            {name}
          </h3>
        </div>
      </div>
      {isSelected && (
        <div className="text-status-success-text">
          <Check size={16} />
        </div>
      )}
    </button>
  );
};
