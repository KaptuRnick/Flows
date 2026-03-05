import React from 'react';
import { User as UserIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../services/authService';

interface AccountButtonProps {
  // No props needed, it will use useAuth hook internally
}

export const AccountButton: React.FC<AccountButtonProps> = () => {
  const { user, signInWithGoogle, signOut } = useAuth();

  const handleClick = () => {
    if (user) {
      signOut();
    } else {
      signInWithGoogle();
    }
  };

  return (
    <button 
      onClick={handleClick}
      className="p-2.5 rounded-xl active:scale-95 transition-all border border-transparent hover:border-slate-200 flex items-center justify-center"
      title={user ? "Click to Logout" : "Click to Sign In"}
    >
      {user?.photoURL ? (
        <img 
          src={user.photoURL} 
          alt={user.displayName || 'User'} 
          className="w-5 h-5 rounded-full object-cover border border-transparent"
        />
      ) : (
        <UserIcon size={20} className="text-text-secondary" />
      )}
    </button>
  );
};
