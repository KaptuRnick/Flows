import React, { useRef, useEffect } from 'react';
import { cn } from '../lib/utils';

interface AutoResizeTextareaProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  autoFocus?: boolean;
  focusTrigger?: number;
  placeholder?: string;
  className?: string;
  isQuestion?: boolean;
}

export const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = ({ 
  value, onChange, onKeyDown, onBlur, autoFocus, focusTrigger, placeholder, className, isQuestion 
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const enforceQuestionMark = () => {
    if (isQuestion && textareaRef.current) {
      const val = textareaRef.current.value;
      if (!val.endsWith('?')) {
        // This shouldn't happen if onChange is handled, but as a fallback
      }
      
      // Enforce cursor position
      const length = val.length;
      if (textareaRef.current.selectionStart > length - 1) {
        const pos = Math.max(0, length - 1);
        textareaRef.current.setSelectionRange(pos, pos);
      }
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
      
      const val = textareaRef.current.value;
      const length = val.length;
      const pos = isQuestion && val.endsWith('?') ? Math.max(0, length - 1) : length;
      textareaRef.current.setSelectionRange(pos, pos);
    }
  }, [autoFocus, focusTrigger, isQuestion]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      onSelect={handleSelectionChange}
      onClick={handleSelectionChange}
      onKeyUp={handleSelectionChange}
      placeholder={placeholder}
      className={cn("resize-none overflow-hidden bg-transparent outline-none break-words whitespace-pre-wrap", className)}
      rows={1}
    />
  );

  function handleSelectionChange() {
    if (isQuestion && textareaRef.current) {
      const val = textareaRef.current.value;
      const length = val.length;
      // If cursor is after the last character (which should be '?')
      if (textareaRef.current.selectionStart > length - 1 && length > 0) {
        const pos = length - 1;
        textareaRef.current.setSelectionRange(pos, pos);
      }
    }
  }
};
