import React, { useState } from 'react';
import { BrandingGroup } from '../molecules/BrandingGroup';
import { ActionsGroup } from '../molecules/ActionsGroup';
import { FeedbackModal } from '../organisms/FeedbackModal';
import { SettingsModal } from '../organisms/SettingsModal';

export const AppHeader: React.FC = () => {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-bg-primary/80 backdrop-blur-xl border-b border-border-default shadow-sm transition-all">
        <div className="px-4 h-[72px] flex items-center justify-between max-w-7xl mx-auto w-full">
          <BrandingGroup />
          <ActionsGroup 
            onFeedbackClick={() => setIsFeedbackOpen(true)} 
            onSettingsClick={() => setIsSettingsOpen(true)}
          />
        </div>
      </header>

      <FeedbackModal 
        isOpen={isFeedbackOpen} 
        onClose={() => setIsFeedbackOpen(false)} 
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
};
