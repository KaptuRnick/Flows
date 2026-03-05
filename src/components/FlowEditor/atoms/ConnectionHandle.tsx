import React from 'react';
import { ArrowRight, ArrowDown, ThumbsUp, ThumbsDown, CheckCircle, HelpCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useFlowEditor } from '../FlowEditorContext';
import { DragSourceType } from '../types';
import { ActionIcon } from './ActionIcon';
import { Step } from '../../../types';
import { s } from '../../../lib/styleRegistry';

interface ConnectionHandleProps {
  step: Step;
  type: DragSourceType;
  className?: string;
}

export const ConnectionHandle: React.FC<ConnectionHandleProps> = ({ step, type, className }) => {
  const { 
    topInHandleRefs, bottomOutHandleRefs, rightOutHandleRefs, 
    handleDragStart, handleAltOutClick, pendingConnectionSource,
    updateStep, virtualBeginId, virtualEndId
  } = useFlowEditor();
  const stepId = step.id;

  const getRef = () => {
    if (type === 'input') return (el: HTMLDivElement | null) => { topInHandleRefs.current[stepId] = el; };
    if (type === 'output') return (el: HTMLDivElement | null) => { bottomOutHandleRefs.current[stepId] = el; };
    if (type === 'alt-out') return (el: HTMLDivElement | null) => { rightOutHandleRefs.current[stepId] = el; };
    return undefined;
  };

  const isAltOut = type === 'alt-out';
  const isOutput = type === 'output';
  const isInput = type === 'input';
  const isPending = pendingConnectionSource === stepId;
  const isVirtual = step.id === virtualBeginId || step.id === virtualEndId;

  const getIconData = () => {
    if (isInput) {
      if (isVirtual) return { icon: undefined, color: undefined };
      return step.type === 'ask' 
        ? { icon: HelpCircle, color: '#9a3412' } // orange-900
        : { icon: CheckCircle, color: '#1e3a8a' }; // blue-900 (for TASK)
    }
    if (step.type === 'task' || step.type === 'begin') {
      return { icon: isOutput ? ArrowDown : ArrowRight, color: undefined };
    }
    if (step.type === 'ask') {
      if (isOutput) {
        return step.areAnswersSwapped 
          ? { icon: ThumbsDown, color: '#ef4444' } 
          : { icon: ThumbsUp, color: '#22c55e' };
      }
      if (isAltOut) {
        return step.areAnswersSwapped 
          ? { icon: ThumbsUp, color: '#22c55e' } 
          : { icon: ThumbsDown, color: '#ef4444' };
      }
    }
    return { icon: ArrowRight, color: undefined };
  };

  const { icon: Icon, color: iconColor } = getIconData();

  const handleTypeToggle = (e: React.MouseEvent) => {
    if (!isInput || isVirtual) return;
    e.stopPropagation();
    const newType = step.type === 'ask' ? 'task' : 'ask';
    let newTitle = step.title.trim();
    if (newType === 'ask') {
      if (!newTitle.endsWith('?')) newTitle += '?';
    } else {
      newTitle = newTitle.replace(/\?+$/, '');
    }
    updateStep(step.id, { type: newType, title: newTitle });
  };

  return (
    <div 
      ref={getRef()}
      data-step-id={stepId}
      data-handle-type={type}
      className={cn(
        "z-20 transition-all",
        (isInput && isVirtual) && "absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-3 bg-slate-900 rounded-full cursor-crosshair hover:bg-blue-500 transition-colors",
        (isOutput || isAltOut || (isInput && !isVirtual)) && cn("absolute rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center touch-none", s("editor:node-handle")),
        isInput && !isVirtual && "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 cursor-pointer",
        isOutput && "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-8",
        isAltOut && "top-1/2 -right-4 -translate-y-1/2 w-8 h-8",
        isAltOut && (isPending ? "ring-4 ring-blue-200 animate-pulse border-blue-400 text-blue-500" : ""),
        className
      )}
      onMouseDown={(e) => handleDragStart(stepId, type, e)}
      onTouchStart={(e) => handleDragStart(stepId, type, e)}
      onClick={(e) => {
        if (isAltOut) handleAltOutClick(stepId, e);
        if (isInput && !isVirtual) handleTypeToggle(e);
      }}
    >
      {Icon && <ActionIcon icon={Icon} size={16} color={iconColor} />}
    </div>
  );
};
