import React from 'react';
import { FeedbackButton } from './FeedbackButton';
import { SettingsButton } from './SettingsButton';
import { AccountButton } from './AccountButton'; // Import the new AccountButton

interface ActionsGroupProps {
  onFeedbackClick: () => void;
  onSettingsClick: () => void;
}

export const ActionsGroup: React.FC<ActionsGroupProps> = ({ onFeedbackClick, onSettingsClick }) => {
  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <FeedbackButton onClick={onFeedbackClick} />
      <SettingsButton onClick={onSettingsClick} />
      <AccountButton /> {/* Use the new AccountButton component */}
    </div>
  );
};
