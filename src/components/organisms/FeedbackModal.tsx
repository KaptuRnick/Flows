import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FeedbackHeader } from '../molecules/FeedbackHeader';
import { FeedbackBody } from '../molecules/FeedbackBody';
import { FeedbackFooter } from '../molecules/FeedbackFooter';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    // Mock send logic
    console.log('Sending feedback:', text);
    setText('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="p-6">
            <FeedbackHeader onBack={onClose} />
            
            <FeedbackBody 
              value={text} 
              onChange={(e) => setText(e.target.value)} 
            />
            
            <FeedbackFooter 
              onSend={handleSend} 
              disabled={!text.trim()} 
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
