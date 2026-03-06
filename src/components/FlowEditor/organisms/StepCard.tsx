import React from 'react';
import { Plus, GripVertical, Trash2, ArrowLeftRight, CheckCircle, HelpCircle, Info } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useFlowEditor } from '../FlowEditorContext';
import { Step } from '../../../types';
import { StatusBadge } from '../atoms/StatusBadge';
import { ConnectionHandle } from '../atoms/ConnectionHandle';
import { ActionIcon } from '../atoms/ActionIcon';
import { StepHeader } from '../molecules/StepHeader';
import { PointItem } from '../molecules/PointItem';
import { s } from '../../../lib/styleRegistry';

interface StepCardProps {
  step: Step;
  index: number;
}

export const StepCard: React.FC<StepCardProps> = ({ step, index }) => {
  const { 
    virtualBeginId, virtualEndId, reachableSteps, focusedStepId, setFocusedStepId, 
    dragSource, dragTarget, addPoint, handleDragStart, handleStepClick, stepRefs,
    updateStep, deleteStep, saveCheckpoint
  } = useFlowEditor();

  const isOrphan = index > 0 && !reachableSteps.has(step.id);

  if (step.id === virtualBeginId) {
    return (
      <React.Fragment key={step.id}>
        <div 
          data-step-id={step.id}
          ref={el => stepRefs.current[step.id] = el}
          className={cn(
            "relative rounded-xl border-2 transition-all w-[75%] min-h-[4rem] flex items-center justify-center bg-slate-900 border-slate-900 text-white shadow-md",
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

  const isAsk = step.type === 'ask';
  const hasAltPath = !!step.alternativeTargetId;
  const isInfoVisible = isAsk || hasAltPath;
  
  // Dynamic styles based on step type
  const cardStyles = isAsk 
    ? "bg-orange-100/80 border-orange-900 text-orange-900" 
    : "bg-blue-100/80 border-blue-900 text-blue-900";

  return (
    <div 
      ref={el => stepRefs.current[step.id] = el}
      data-step-id={step.id}
      className={cn(
        "relative rounded-2xl border-2 transition-all w-[75%] shadow-md group",
        cardStyles,
        isOrphan ? "border-red-500 bg-red-100 grayscale-[0.5] opacity-80" : "",
        focusedStepId === step.id ? "ring-2 ring-blue-500 ring-offset-2" : "",
        dragSource?.stepId === step.id ? "opacity-50 scale-95" : "",
        dragTarget === step.id ? "ring-4 ring-emerald-200 scale-[1.02]" : ""
      )}
      onClick={() => { setFocusedStepId(step.id); handleStepClick(step.id); }}
      onFocus={() => saveCheckpoint()}
    >
      <ConnectionHandle step={step} type="input" />
      
      {/* Container for default output and switch button */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 z-20 flex items-center">
        <div className="relative flex items-center">
          <ConnectionHandle step={step} type="output" className="relative !top-0 !left-0 !translate-x-0 !translate-y-0" />
          
          {isAsk && (
            <div className="absolute left-full">
              <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    updateStep(step.id, { areAnswersSwapped: !step.areAnswersSwapped }, true); 
                  }}
                  className={cn("w-8 h-8 text-blue-900", s("editor:action-button"))}
                  title="Swap Yes/No"
              >
                  <ActionIcon icon={ArrowLeftRight} size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Alt-out handle and tangent info button */}
      <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 z-20">
         <div className="relative flex flex-col items-center">
            <ConnectionHandle step={step} type="alt-out" className="relative !top-0 !right-0 !translate-y-0" />
            
            {isInfoVisible && (
              <div className="absolute top-full">
                <button 
                    className={cn("w-8 h-8 text-blue-900", s("editor:action-button"))}
                    title="Step Info"
                >
                    <ActionIcon icon={Info} size={18} />
                </button>
              </div>
            )}
         </div>
      </div>

      {/* Step Index */}
      <div className="absolute top-0 left-0 -translate-y-1/2 -translate-x-1/2 z-10">
        <div className="scale-90">
          <StatusBadge type="index" content={step.index} />
        </div>
      </div>

      {/* Absolute positioned actions (Delete) */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 z-10">
        <button 
            onClick={(e) => { e.stopPropagation(); deleteStep(step.id); }}
            className={cn("w-8 h-8 text-red-500", s("editor:action-button"))}
            title="Delete Step"
        >
            <ActionIcon icon={Trash2} size={18} />
        </button>
      </div>

      <div 
        className={cn(
          "absolute left-0 top-0 bottom-0 w-8 flex items-center justify-center cursor-grab active:cursor-grabbing border-r touch-none",
          isAsk ? "border-orange-900/20 text-orange-900/40" : "border-blue-900/20 text-blue-900/40"
        )}
        onMouseDown={(e) => handleDragStart(step.id, 'step', e)}
        onTouchStart={(e) => handleDragStart(step.id, 'step', e)}
      >
        <ActionIcon icon={GripVertical} size={16} />
      </div>

      <div className="p-4 pl-12">
         <StepHeader step={step} />

         {step.type !== 'ask' && (
           <div className="space-y-3">
              {step.points.map((point, pIdx) => (
                  <PointItem key={point.id} stepId={step.id} point={point} index={pIdx} />
              ))}
              <button 
                  onClick={(e) => { e.stopPropagation(); addPoint(step.id); }}
                  className={cn(
                    "flex items-center gap-2 text-xs font-bold py-1 px-2 rounded-lg transition-all ml-4 border border-transparent active:bg-blue-200/50",
                    isAsk ? "text-orange-900" : "text-blue-900"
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
