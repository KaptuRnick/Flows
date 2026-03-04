import React from 'react';
import { Trash2, ArrowLeftRight } from 'lucide-react';
import { Textarea } from '../atoms/Textarea';
import { ActionIcon } from '../atoms/ActionIcon';
import { useFlowEditor } from '../FlowEditorContext';
import { Step } from '../../../types';
import { cn } from '../../../lib/utils';

interface StepHeaderProps {
  step: Step;
}

export const StepHeader: React.FC<StepHeaderProps> = ({ step }) => {
  const { 
    updateStep, deleteStep, focusedStepId, focusTrigger, 
    addStep, displaySteps, setFocusedStepId, setFocusTrigger 
  } = useFlowEditor();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (step.title.trim() === '') {
        deleteStep(step.id);
      } else {
        const currentIndex = displaySteps.findIndex(s => s.id === step.id);
        if (currentIndex !== -1) {
          addStep('task', currentIndex); // currentIndex because displaySteps includes BEGIN at 0
        }
      }
    } else if (e.key === 'Backspace' && step.title === '') {
      e.preventDefault();
      const currentIndex = displaySteps.findIndex(s => s.id === step.id);
      if (currentIndex > 1) { // 0 is BEGIN, 1 is first real step
        const prevStep = displaySteps[currentIndex - 1];
        deleteStep(step.id);
        setFocusedStepId(prevStep.id);
        setFocusTrigger(prev => prev + 1);
      } else {
        deleteStep(step.id);
      }
    }
  };

  const handleBlur = () => {
    if (step.title.trim() === '') {
      deleteStep(step.id);
    }
  };

  return (
    <div className="flex items-start gap-3 mb-3">
      <div className="flex-1">
          <Textarea
              value={step.title}
              onChange={(e) => updateStep(step.id, { title: e.target.value })}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              placeholder={step.type === 'ask' ? "Ask a question..." : "What needs to be done?"}
              className="text-lg font-bold"
              autoFocus={focusedStepId === step.id}
              focusTrigger={focusTrigger}
          />
      </div>
    </div>
  );
};
