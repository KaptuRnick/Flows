import React from 'react';
import { SettingsTitle } from '../atoms/SettingsTitle';
import { SettingsCloseButton } from '../atoms/SettingsCloseButton';
import { SettingsBackButton } from '../atoms/SettingsBackButton';

interface SettingsHeaderProps {
  onClose: () => void;
  onBack?: () => void;
  title?: string;
}

export const SettingsHeader: React.FC<SettingsHeaderProps> = ({ onClose, onBack, title }) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        {onBack && <SettingsBackButton onClick={onBack} />}
        {title ? (
          <h2 className="text-xl font-semibold text-ink">{title}</h2>
        ) : (
          <SettingsTitle />
        )}
      </div>
      <SettingsCloseButton onClick={onClose} />
    </div>
  );
};
