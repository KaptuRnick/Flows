import React from 'react';
import { Plus, CheckCircle, HelpCircle, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useFlowEditor } from '../FlowEditorContext';
import { StepCard } from './StepCard';
import { SVGCanvas } from './SVGCanvas';
import { ActionIcon } from '../atoms/ActionIcon';
import { StatusBadge } from '../atoms/StatusBadge';
import { ConfirmDialog } from '../../ConfirmDialog';

export const StepList: React.FC = () => {
  const { 
    flow, displaySteps, dragSource, dropIndex, stepRefs, addStep, updateStep, deleteFlow, onBack,
    containerRef, handleDragMove, handleDragEnd, forceUpdate 
  } = useFlowEditor();

  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-y-auto relative p-4 pb-64"
      onScroll={() => forceUpdate()}
      onMouseMove={handleDragMove}
      onTouchMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onTouchEnd={handleDragEnd}
    >
      <SVGCanvas />
      
      <div className="flex flex-col gap-12 relative z-10 mt-8 pl-4">
        {dropIndex !== null && dragSource?.type === 'step' && (
           <div 
             className="absolute left-4 right-32 h-1 bg-blue-500 z-50 rounded-full transition-all duration-100"
             style={{ 
               top: (() => {
                  if (dropIndex < displaySteps.length) {
                      const el = stepRefs.current[displaySteps[dropIndex].id];
                      return el ? el.offsetTop - 24 : 0;
                  } else {
                      const el = stepRefs.current[displaySteps[displaySteps.length - 1].id];
                      return el ? el.offsetTop + el.offsetHeight + 24 : 0;
                  }
               })()
             }}
           />
        )}

        {displaySteps.map((step, index) => (
          <React.Fragment key={step.id}>
            <StepCard step={step} index={index} />
            {step.type !== 'end' && index < displaySteps.length - 1 && (
              <div className="h-0 flex items-center justify-center relative z-30 w-[75%]">
                <div className="relative flex items-center justify-center w-full">
                  {/* Centered ADD Button */}
                  <button
                      onClick={() => addStep('task', index)}
                      className="w-8 h-8 bg-emerald-500 text-white border-2 border-emerald-400 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110 z-10"
                      title="Insert Step"
                  >
                      <ActionIcon icon={Plus} size={16} />
                  </button>
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Delete Flow Button */}
      <div className="mt-16 mb-8 flex justify-center">
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 border-2 border-red-100 rounded-2xl font-bold hover:bg-red-100 transition-all active:scale-95"
        >
          <Trash2 size={20} />
          Delete Flow
        </button>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Flow"
        message="Are you sure you want to delete this flow? This action cannot be undone and all associated data will be lost."
        confirmText="Delete"
        cancelText="Cancel"
        isDestructive={true}
        onConfirm={() => {
          deleteFlow(flow.id);
          onBack();
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};
