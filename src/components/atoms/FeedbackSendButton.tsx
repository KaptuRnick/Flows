import React from 'react';

interface FeedbackSendButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export const FeedbackSendButton: React.FC<FeedbackSendButtonProps> = ({ onClick, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
    >
      Send Feedback
    </button>
  );
};
