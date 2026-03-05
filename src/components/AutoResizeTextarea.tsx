import React, { useRef, useEffect } from 'react';
import { cn } from '../lib/utils';

interface AutoResizeTextareaProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  onClick?: (e: React.MouseEvent<HTMLTextAreaElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  autoFocus?: boolean;
  focusTrigger?: number;
  placeholder?: string;
  className?: string;
  isQuestion?: boolean;
}

export const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = ({
  value, onChange, onKeyDown, onBlur, onClick, onFocus, autoFocus, focusTrigger, placeholder, className, isQuestion 
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const setCursorAtEnd = () => {
    if (textareaRef.current) {
      const length = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(length, length);
    }
  };

  // Auto-resize logic
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value]);

  // Auto-focus and set cursor at end logic
  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
      // Only set cursor to end if it's a new, empty field being auto-focused.
      // Otherwise, rely on browser's default click behavior for cursor placement.
      if (value.length === 0) { 
        setCursorAtEnd();
      }
    }
  }, [autoFocus, focusTrigger, value]); // Add value to dependencies

  
  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      onClick={onClick} // Pass onClick directly
      onFocus={onFocus} // Pass onFocus directly
      placeholder={placeholder}
      className={cn("resize-none overflow-hidden bg-transparent outline-none break-words whitespace-pre-wrap", className)}
      rows={1}
    />
  );
};
