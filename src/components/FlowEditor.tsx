import React, { useEffect } from 'react';
import { FlowEditorProvider, useFlowEditor } from './FlowEditor/FlowEditorContext';
import { EditorHeader } from './FlowEditor/organisms/EditorHeader';
import { StepList } from './FlowEditor/organisms/StepList';
import { cn } from '../lib/utils';

interface FlowEditorProps {
  flowId: string;
  onBack: () => void;
}

const FlowEditorContent: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { isGlobalDragging } = useFlowEditor();

  // Disable text selection globally while dragging in the editor
  useEffect(() => {
    if (isGlobalDragging) {
      document.body.classList.add('select-none');
    } else {
      document.body.classList.remove('select-none');
    }
    return () => document.body.classList.remove('select-none');
  }, [isGlobalDragging]);

  return (
    <div className={cn(
      "flex flex-col h-screen bg-bg text-ink transition-colors duration-300",
      isGlobalDragging && "cursor-grabbing"
    )}>
      <EditorHeader onBack={onBack} />
      <StepList />
    </div>
  );
};

export const FlowEditor: React.FC<FlowEditorProps> = ({ flowId, onBack }) => {
  return (
    <FlowEditorProvider flowId={flowId} onBack={onBack}>
      <FlowEditorContent onBack={onBack} />
    </FlowEditorProvider>
  );
};
