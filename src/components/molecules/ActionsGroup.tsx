import React from 'react';
import { FeedbackButton } from './FeedbackButton';
import { SettingsButton } from './SettingsButton';

interface ActionsGroupProps {
  onFeedbackClick: () => void;
  onSettingsClick: () => void;
}

export const ActionsGroup: React.FC<ActionsGroupProps> = ({ onFeedbackClick, onSettingsClick }) => {
  return (
    <div className="flex items-center gap-1">
      <FeedbackButton onClick={onFeedbackClick} />
      <SettingsButton onClick={onSettingsClick} />
    </div>
  );
};
