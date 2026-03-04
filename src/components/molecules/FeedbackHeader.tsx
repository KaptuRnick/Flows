import React from 'react';
import { FeedbackBackButton } from '../atoms/FeedbackBackButton';
import { FeedbackTitle } from '../atoms/FeedbackTitle';

interface FeedbackHeaderProps {
  onBack: () => void;
}

export const FeedbackHeader: React.FC<FeedbackHeaderProps> = ({ onBack }) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <FeedbackTitle />
      <FeedbackBackButton onClick={onBack} />
    </div>
  );
};
