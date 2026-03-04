import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SettingsHeader } from '../molecules/SettingsHeader';
import { SettingsList } from '../molecules/SettingsList';
import { SettingsLanguageList } from '../molecules/SettingsLanguageList';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsView = 'main' | 'language';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [view, setView] = useState<SettingsView>('main');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');

  if (!isOpen) return null;

  const handleClose = () => {
    setView('main');
    onClose();
  };

  const getTitle = () => {
    switch (view) {
      case 'language': return 'Language';
      default: return undefined;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-sm bg-bg rounded-2xl shadow-xl overflow-hidden border border-slate-200/60 transition-colors"
          >
            <div className="p-6">
              <SettingsHeader 
                onClose={handleClose} 
                onBack={view !== 'main' ? () => setView('main') : undefined}
                title={getTitle()}
              />
              
              <AnimatePresence mode="wait">
                {view === 'main' && (
                  <motion.div
                    key="main"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SettingsList 
                      onLanguageClick={() => setView('language')} 
                    />
                  </motion.div>
                )}
                {view === 'language' && (
                  <motion.div
                    key="language"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SettingsLanguageList 
                      selectedCode={selectedLanguage}
                      onSelect={(code) => setSelectedLanguage(code)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
