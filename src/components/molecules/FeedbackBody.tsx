import React from 'react';
import { FeedbackTextarea } from '../atoms/FeedbackTextarea';

interface FeedbackBodyProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export const FeedbackBody: React.FC<FeedbackBodyProps> = ({ value, onChange }) => {
  return (
    <div className="mb-6">
      <FeedbackTextarea value={value} onChange={onChange} />
    </div>
  );
};
