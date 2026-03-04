import React from 'react';
import { FeedbackButton } from './FeedbackButton';
import { SettingsButton } from './SettingsButton';
import { useAuth } from '../../services/authService';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';

interface ActionsGroupProps {
  onFeedbackClick: () => void;
  onSettingsClick: () => void;
}

export const ActionsGroup: React.FC<ActionsGroupProps> = ({ onFeedbackClick, onSettingsClick }) => {
  const { user, signInWithGoogle, signOut } = useAuth();

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <FeedbackButton onClick={onFeedbackClick} />
      <SettingsButton onClick={onSettingsClick} />
      
      <div className="h-6 w-[1px] bg-border-default mx-1" />

      {user ? (
        <div className="flex items-center gap-2">
          {user.photoURL ? (
            <img 
              src={user.photoURL} 
              alt={user.displayName || 'User'} 
              className="w-8 h-8 rounded-full border border-border-default cursor-pointer hover:ring-2 hover:ring-accent-primary/20 transition-all"
              onClick={() => signOut()}
              title="Click to Logout"
            />
          ) : (
            <button 
              onClick={() => signOut()}
              className="p-2 rounded-full hover:bg-bg-secondary text-text-secondary transition-colors"
            >
              <UserIcon size={20} />
            </button>
          )}
        </div>
      ) : (
        <button 
          onClick={() => signInWithGoogle()}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent-primary text-white hover:bg-accent-secondary transition-all text-sm font-medium shadow-sm hover:shadow-md"
        >
          <LogIn size={16} />
          <span className="hidden sm:inline">Sign In</span>
        </button>
      )}
    </div>
  );
};
