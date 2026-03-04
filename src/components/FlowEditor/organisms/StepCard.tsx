import React from 'react';
import { Plus, GripVertical, Trash2, ArrowLeftRight, CheckCircle, HelpCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useFlowEditor } from '../FlowEditorContext';
import { Step } from '../../../types';
import { StatusBadge } from '../atoms/StatusBadge';
import { ConnectionHandle } from '../atoms/ConnectionHandle';
import { ActionIcon } from '../atoms/ActionIcon';
import { StepHeader } from '../molecules/StepHeader';
import { PointItem } from '../molecules/PointItem';

interface StepCardProps {
  step: Step;
  index: number;
}

export const StepCard: React.FC<StepCardProps> = ({ step, index }) => {
  const { 
    virtualBeginId, virtualEndId, reachableSteps, focusedStepId, setFocusedStepId, 
    dragSource, dragTarget, addPoint, handleDragStart, handleStepClick, stepRefs,
    updateStep, deleteStep
  } = useFlowEditor();

  const isOrphan = index > 0 && !reachableSteps.has(step.id);

  if (step.id === virtualBeginId) {
    return (
      <React.Fragment key={step.id}>
        <div 
          data-step-id={step.id}
          ref={el => stepRefs.current[step.id] = el}
          className={cn(
            "relative rounded-xl border-2 transition-all w-[75%] min-h-[4rem] flex items-center justify-center bg-ink border-ink text-bg shadow-md",
            dragTarget === step.id ? "ring-4 ring-emerald-200 scale-[1.02]" : ""
          )}
          onClick={() => handleStepClick(step.id)}
        >
          <StatusBadge type="start" />
          <ConnectionHandle step={step} type="output" />
        </div>
      </React.Fragment>
    );
  }

  if (step.id === virtualEndId) {
    return (
      <div 
        key={step.id}
        data-step-id={step.id}
        ref={el => stepRefs.current[step.id] = el}
        className={cn(
          "relative rounded-xl border-2 transition-all w-[75%] min-h-[4rem] flex items-center justify-center bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 shadow-sm mt-4",
          dragTarget === step.id ? "ring-4 ring-emerald-200 scale-[1.02]" : ""
        )}
        onClick={() => handleStepClick(step.id)}
      >
        <ConnectionHandle step={step} type="input" />
        <StatusBadge type="end" />
      </div>
    );
  }

  return (
    <div 
      ref={el => stepRefs.current[step.id] = el}
      data-step-id={step.id}
      className={cn(
        "relative rounded-xl border-2 transition-all w-[75%] shadow-sm group",
        step.type === 'ask' ? "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800" : "bg-bg border-slate-100 dark:border-slate-800",
        isOrphan ? "border-red-200 bg-red-50/20" : "",
        focusedStepId === step.id ? "ring-2 ring-blue-500 ring-offset-2" : "",
        dragSource?.stepId === step.id ? "opacity-50 scale-95" : "",
        dragTarget === step.id ? "ring-4 ring-emerald-200 scale-[1.02]" : "",
        isOrphan ? "grayscale-[0.5]" : ""
      )}
      onClick={() => { setFocusedStepId(step.id); handleStepClick(step.id); }}
    >
      <ConnectionHandle step={step} type="input" />
      <ConnectionHandle step={step} type="output" />
      <ConnectionHandle step={step} type="alt-out" />

      {/* Step Index - Positioned at top-left corner intersection */}
      <div className="absolute top-0 left-0 -translate-y-1/2 -translate-x-1/2 z-10">
        <div className="scale-90">
          <StatusBadge type="index" content={step.index} />
        </div>
      </div>

      {/* Absolute positioned actions */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 z-10">
        <button 
            onClick={(e) => { e.stopPropagation(); deleteStep(step.id); }}
            className="w-8 h-8 bg-bg border-2 border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center shadow-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
            title="Delete Step"
        >
            <ActionIcon icon={Trash2} size={18} />
        </button>
      </div>

      {step.type === 'ask' && (
        <div className="absolute top-1/2 -right-4 translate-y-4 z-10">
          <button 
              onClick={(e) => { e.stopPropagation(); updateStep(step.id, { areAnswersSwapped: !step.areAnswersSwapped }); }}
              className={cn(
                  "w-8 h-8 border-2 rounded-full flex items-center justify-center shadow-sm transition-all",
                  step.areAnswersSwapped 
                    ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-600 hover:bg-amber-100" 
                    : "bg-bg border-slate-200 dark:border-slate-800 text-slate-400 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50"
              )}
              title="Swap Yes/No"
          >
              <ActionIcon icon={ArrowLeftRight} size={18} />
          </button>
        </div>
      )}

      <div 
        className="absolute left-0 top-0 bottom-0 w-8 flex items-center justify-center cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-400 border-r border-slate-50 touch-none"
        onMouseDown={(e) => handleDragStart(step.id, 'step', e)}
        onTouchStart={(e) => handleDragStart(step.id, 'step', e)}
      >
        <ActionIcon icon={GripVertical} size={16} />
      </div>

      <div className="p-4 pl-12">
         {isOrphan && <StatusBadge type="orphan" />}
         <StepHeader step={step} />

         {step.type !== 'ask' && (
           <div className="space-y-3">
              {step.points.map((point, pIdx) => (
                  <PointItem key={point.id} stepId={step.id} point={point} index={pIdx} />
              ))}
              <button 
                  onClick={(e) => { e.stopPropagation(); addPoint(step.id); }}
                  className={cn(
                    "flex items-center gap-2 text-xs font-medium py-1 px-2 rounded-lg transition-all ml-4",
                    "text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                  )}
              >
                  <ActionIcon icon={Plus} size={14} />
                  Add Point
              </button>
           </div>
         )}
      </div>
    </div>
  );
};
