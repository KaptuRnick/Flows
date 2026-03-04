import React from 'react';
import { FeedbackSendButton } from '../atoms/FeedbackSendButton';

interface FeedbackFooterProps {
  onSend: () => void;
  disabled?: boolean;
}

export const FeedbackFooter: React.FC<FeedbackFooterProps> = ({ onSend, disabled }) => {
  return (
    <div className="flex justify-end">
      <FeedbackSendButton onClick={onSend} disabled={disabled} />
    </div>
  );
};
