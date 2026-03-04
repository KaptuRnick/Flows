import React from 'react';
import { FlowEditorProvider } from './FlowEditor/FlowEditorContext';
import { EditorHeader } from './FlowEditor/organisms/EditorHeader';
import { StepList } from './FlowEditor/organisms/StepList';

interface FlowEditorProps {
  flowId: string;
  onBack: () => void;
}

export const FlowEditor: React.FC<FlowEditorProps> = ({ flowId, onBack }) => {
  return (
    <FlowEditorProvider flowId={flowId} onBack={onBack}>
      <div className="flex flex-col h-screen bg-bg text-ink transition-colors duration-300">
        <EditorHeader onBack={onBack} />
        <StepList />
      </div>
    </FlowEditorProvider>
  );
};
