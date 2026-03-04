import React from 'react';
import { Bell } from 'lucide-react';

export const SettingsItemNotifications: React.FC = () => {
  return (
    <div className="flex items-center justify-between p-4 bg-bg-secondary rounded-xl hover:bg-bg-tertiary transition-colors cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-bg-primary rounded-lg shadow-sm text-text-secondary">
          <Bell size={20} />
        </div>
        <div>
          <h3 className="text-sm font-medium text-text-primary">Notifications</h3>
          <p className="text-xs text-text-tertiary">Customize alerts</p>
        </div>
      </div>
    </div>
  );
};
