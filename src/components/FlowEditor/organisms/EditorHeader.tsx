import React from 'react';
import { ArrowLeft, Save, Undo, Redo } from 'lucide-react';
import { useFlowEditor } from '../FlowEditorContext';
import { cn } from '../../../lib/utils';

interface EditorHeaderProps {
  onBack: () => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({ onBack }) => {
  const { flow, persistChanges, isDirty, undo, redo, canUndo, canRedo } = useFlowEditor();

  return (
    <div className="h-16 px-4 border-b border-border-default flex items-center justify-between bg-bg-primary shrink-0 z-40 relative">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-bg-secondary text-text-secondary active:scale-95 transition-all"
        >
          <ArrowLeft size={24} />
        </button>
        
        <div className="flex flex-col">
          <h1 className="font-bold text-text-primary leading-tight truncate max-w-[180px] sm:max-w-xs">
            {flow.name}
          </h1>
          {isDirty && (
            <span className="text-[10px] text-amber-600 font-bold uppercase tracking-wider animate-pulse">
              Unsaved Changes
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Undo/Redo Group moved to the right */}
        <div className="flex items-center gap-1 bg-bg-tertiary p-1 rounded-xl border border-border-default">
           <button 
            onClick={undo}
            disabled={!canUndo}
            className={cn(
                "p-1.5 rounded-lg transition-all active:scale-90",
                canUndo ? "text-text-primary hover:bg-bg-primary" : "text-text-tertiary opacity-30 cursor-not-allowed"
            )}
            title="Undo (Ctrl+Z)"
           >
             <Undo size={18} />
           </button>
           <button 
            onClick={redo}
            disabled={!canRedo}
            className={cn(
                "p-1.5 rounded-lg transition-all active:scale-90",
                canRedo ? "text-text-primary hover:bg-bg-primary" : "text-text-tertiary opacity-30 cursor-not-allowed"
            )}
            title="Redo (Ctrl+Y)"
           >
             <Redo size={18} />
           </button>
        </div>

        <button 
          onClick={persistChanges}
          disabled={!isDirty}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-sm",
            isDirty 
              ? "bg-violet-600 text-white shadow-violet-200" 
              : "bg-bg-tertiary text-text-tertiary cursor-not-allowed"
          )}
        >
          <Save size={18} />
          <span>Save</span>
        </button>
      </div>
    </div>
  );
};
