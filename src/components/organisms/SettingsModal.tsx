import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SettingsHeader } from '../molecules/SettingsHeader';
import { SettingsList } from '../molecules/SettingsList';
import { SettingsLanguageList } from '../molecules/SettingsLanguageList';
import { Preferences } from '../molecules/Preferences';
import { useApp } from '../../store';
import { X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsView = 'main' | 'language' | 'preferences';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { preferences, updatePreferences } = useApp();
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
      case 'preferences': return 'Preferences';
      default: return 'Settings';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-sm bg-bg-primary rounded-2xl shadow-xl overflow-hidden relative border border-border-default transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Area following ConfirmDialog style */}
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-xl font-bold text-text-primary">{getTitle()}</h2>
                 <button 
                  onClick={handleClose}
                  className="p-1 text-text-tertiary hover:text-text-primary hover:bg-bg-secondary rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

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
                      onPreferencesClick={() => setView('preferences')}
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
                    <div className="mt-6 flex justify-end">
                       <button 
                        onClick={() => setView('main')}
                        className="px-4 py-2 text-sm font-medium bg-bg-secondary text-text-secondary hover:text-text-primary rounded-lg transition-colors border border-border-default"
                       >
                         Back
                       </button>
                    </div>
                  </motion.div>
                )}
                {view === 'preferences' && (
                  <motion.div
                    key="preferences"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Preferences 
                      preferences={preferences}
                      onUpdate={updatePreferences}
                    />
                    <div className="mt-6 flex justify-end">
                       <button 
                        onClick={() => setView('main')}
                        className="px-4 py-2 text-sm font-medium bg-bg-secondary text-text-secondary hover:text-text-primary rounded-lg transition-colors border border-border-default"
                       >
                         Back
                       </button>
                    </div>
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
