import React from 'react';
import { LanguageOption } from '../atoms/LanguageOption';

interface SettingsLanguageListProps {
  onSelect: (code: string) => void;
  selectedCode: string;
}

const languages = [
  { code: 'de-DE', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'en-US', name: 'English', flag: '🇺🇸' },
  { code: 'es-ES', name: 'Español', flag: '🇪🇸' },
  { code: 'fr-FR', name: 'Français', flag: '🇫🇷' },
  { code: 'pl-PL', name: 'Polski', flag: '🇵🇱' },
  { code: 'pt-BR', name: 'Português', flag: '🇧🇷' },
  { code: 'ru-RU', name: 'Русский', flag: '🇷🇺' },
  { code: 'zh-CN', name: '中文', flag: '🇨🇳' },
  { code: 'ja-JP', name: '日本語', flag: '🇯🇵' },
  { code: 'hi-IN', name: 'हिन्दी', flag: '🇮🇳' }
];

export const SettingsLanguageList: React.FC<SettingsLanguageListProps> = ({ onSelect, selectedCode }) => {
  return (
    <div className="grid grid-cols-2 gap-2">
      {languages.map((lang) => (
        <LanguageOption
          key={lang.code}
          code={lang.code}
          name={lang.name}
          flag={lang.flag}
          isSelected={selectedCode === lang.code}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
};
