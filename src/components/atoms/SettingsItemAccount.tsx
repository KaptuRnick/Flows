import React from 'react';
import { User } from 'lucide-react';

export const SettingsItemAccount: React.FC = () => {
  return (
    <div className="flex items-center justify-between p-4 bg-bg-secondary rounded-xl hover:bg-bg-tertiary transition-colors cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-bg-primary rounded-lg shadow-sm text-text-secondary">
          <User size={20} />
        </div>
        <div>
          <h3 className="text-sm font-medium text-text-primary">Account</h3>
          <p className="text-xs text-text-tertiary">Manage your profile</p>
        </div>
      </div>
    </div>
  );
};
