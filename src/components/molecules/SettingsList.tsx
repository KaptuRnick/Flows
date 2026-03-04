import React from 'react';
import { SettingsItemAccount } from '../atoms/SettingsItemAccount';
import { SettingsItemNotifications } from '../atoms/SettingsItemNotifications';
import { SettingsItemLanguage } from '../atoms/SettingsItemLanguage';

interface SettingsListProps {
  onLanguageClick: () => void;
}

export const SettingsList: React.FC<SettingsListProps> = ({ onLanguageClick }) => {
  return (
    <div className="flex flex-col gap-3">
      <SettingsItemAccount />
      <SettingsItemNotifications />
      <SettingsItemLanguage onClick={onLanguageClick} />
    </div>
  );
};
