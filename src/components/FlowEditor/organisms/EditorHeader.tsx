import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Textarea } from '../atoms/Textarea';
import { ActionIcon } from '../atoms/ActionIcon';
import { useFlowEditor } from '../FlowEditorContext';
import { ConfirmDialog } from '../../ConfirmDialog';

interface EditorHeaderProps {
  onBack: () => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({ onBack }) => {
  const { flow, updateFlow, isDirty, persistChanges } = useFlowEditor();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleBackClick = () => {
    if (isDirty) {
      setShowConfirm(true);
    } else {
      onBack();
    }
  };

  const handleConfirmExit = () => {
    persistChanges();
    onBack();
  };

  const handleDiscardExit = () => {
    onBack();
  };

  return (
    <>
      <div className="bg-bg border-b border-slate-200 dark:border-slate-800 p-4 flex items-center gap-4 z-20 shadow-sm transition-colors duration-300">
        <button onClick={handleBackClick} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
          <ActionIcon icon={ArrowLeft} size={20} />
        </button>
        <div className="flex-1">
          <Textarea
            value={flow.name}
            onChange={(e) => updateFlow({ ...flow, name: e.target.value })}
            className="text-sm font-bold"
          />
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Save changes?"
        message="You have made changes to this flow. Would you like to save them before leaving?"
        confirmText="Save and exit"
        cancelText="Discard changes"
        onConfirm={handleConfirmExit}
        onCancel={handleDiscardExit}
        onClose={() => setShowConfirm(false)}
      />
    </>
  );
};
