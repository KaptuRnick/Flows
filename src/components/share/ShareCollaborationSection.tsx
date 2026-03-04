import React from 'react';
import { Globe, Users, Lock } from 'lucide-react';
import { ShareableItem } from '../../types/share';
import { ShareOptionCard } from './ShareOptionCard';

interface ShareCollaborationSectionProps {
  item: ShareableItem;
  isLoggedIn?: boolean; // In real app, this would come from auth context
}

export const ShareCollaborationSection: React.FC<ShareCollaborationSectionProps> = ({ 
  item, 
  isLoggedIn = false 
}) => {
  const isFlow = item.type === 'flow';
  
  const title = isFlow ? "Make public" : "Co-op";
  const description = isFlow
    ? "Add your flow to the public database where others can browse and use it as inspiration."
    : "Invite others to work on this task together. They will see progress in real-time and can check off items.";
  
  const icon = isFlow ? <Globe className="w-5 h-5" /> : <Users className="w-5 h-5" />;

  return (
    <div className="space-y-4">
      <ShareOptionCard
        title={title}
        description={description}
        icon={icon}
        disabled={!isLoggedIn}
      >
        <button
          disabled={!isLoggedIn}
          className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
            isLoggedIn
              ? 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
              : 'bg-gray-50 text-gray-400 cursor-not-allowed border border-gray-200'
          }`}
        >
          {isFlow ? (
            <>
              <Globe className="w-4 h-4" />
              <span>Make public</span>
            </>
          ) : (
            <>
              <Users className="w-4 h-4" />
              <span>Start Co-op</span>
            </>
          )}
        </button>
        
        {!isLoggedIn && (
          <p className="text-[10px] text-indigo-600 font-medium mt-2 text-center">
            Log in to unlock this feature
          </p>
        )}
      </ShareOptionCard>
    </div>
  );
};
