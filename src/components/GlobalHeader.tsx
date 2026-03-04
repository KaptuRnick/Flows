import React from 'react';
import { Settings, Lightbulb } from 'lucide-react';
import { cn } from '../lib/utils';

export const GlobalHeader: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 h-16 px-4 flex items-center justify-between sticky top-0 z-40 shadow-sm">
      {/* Molecule: Branding Area */}
      <div className="flex items-center gap-3">
        {/* Atom: Logo Container */}
        <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center shadow-sm">
          {/* Placeholder for Logo */}
          <div className="w-3 h-3 bg-white/20 rounded-sm" />
        </div>
        
        {/* Atom: App Title */}
        <h1 className="text-xl font-black tracking-tighter text-slate-900">
          FLOWS
        </h1>
      </div>

      {/* Molecule: Actions Area */}
      <div className="flex items-center gap-2">
        {/* Atom: Feedback Button */}
        <button 
          className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-full transition-all"
          title="Feedback"
        >
          <Lightbulb size={20} />
        </button>

        {/* Atom: Settings Button */}
        <button 
          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all"
          title="Settings"
        >
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};
