import React from 'react';
import { AutoResizeTextarea as GlobalAutoResizeTextarea } from '../../AutoResizeTextarea';
import { cn } from '../../../lib/utils';

interface TextareaProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  onClick?: (e: React.MouseEvent<HTMLTextAreaElement>) => void; // Added onClick
  onFocus?: (e: React.FocusEvent<HTMLTextAreaElement>) => void; // Added onFocus
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  focusTrigger?: number;
}

export const Textarea: React.FC<TextareaProps> = ({ 
  value, 
  onChange, 
  onKeyDown,
  onBlur,
  onClick, // Pass onClick
  onFocus, // Pass onFocus
  placeholder, 
  className, 
  autoFocus, 
  focusTrigger 
}) => {
  return (
    <GlobalAutoResizeTextarea
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      onClick={onClick} // Pass onClick down
      onFocus={onFocus} // Pass onFocus down
      placeholder={placeholder}
      className={cn("w-full p-0 border-none focus:ring-0 bg-transparent", className)}
      autoFocus={autoFocus}
      focusTrigger={focusTrigger}
    />
  );
};
