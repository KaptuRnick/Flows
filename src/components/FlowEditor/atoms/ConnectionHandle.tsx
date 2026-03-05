import React, { useCallback } from 'react';
import { ArrowRight, ArrowDown, ThumbsUp, ThumbsDown, CheckCircle, HelpCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useFlowEditor } from '../FlowEditorContext';
import { DragSourceType } from '../types';
import { ActionIcon } from './ActionIcon';
import { Step } from '../../../types';
import { s } from '../../../lib/styleRegistry';

// Updated colors to be more sophisticated and less "neon"
const COLORS = {
  GREEN: '#166534', // emerald-800
  RED: '#991b1b',   // red-800
  BLUE: '#1e40af',  // blue-800
  GRAY: '#64748b',  // slate-500
  ORANGE: '#9a3412' // orange-900
};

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
  const isVirtualBeginOut = isOutput && step.id === virtualBeginId;
  const isVirtualEndIn = isInput && step.id === virtualEndId;

  // New condition: default OUT node of a TASK step that has an alternative connection
  // This node is visually "disabled" but should be clickable to restore default.
  const canRestoreDefaultConnection = isOutput && (step.type === 'task' || step.type === 'begin') && !!step.alternativeTargetId;

  const getIconData = () => {
    if (isVirtualBeginOut || isVirtualEndIn) {
      return { icon: ArrowDown, color: 'white' }; // White arrow for BEGIN OUT and END IN
    }
    
    if (isInput) {
      return step.type === 'ask' 
        ? { icon: HelpCircle, color: COLORS.ORANGE } 
        : { icon: CheckCircle, color: COLORS.BLUE };
    }
    
    if (isOutput) {
      if (step.type === 'ask') { // Handle default OUT for ASK steps
        return step.areAnswersSwapped 
          ? { icon: ThumbsDown, color: COLORS.RED } 
          : { icon: ThumbsUp, color: COLORS.GREEN };
      } else { // Default arrow for tasks, now gray
        return { icon: ArrowDown, color: COLORS.GRAY };
      }
    }
    
    if (isAltOut) {
      if (step.type === 'ask') {
        return step.areAnswersSwapped 
          ? { icon: ThumbsUp, color: COLORS.GREEN } 
          : { icon: ThumbsDown, color: COLORS.RED };
      }
      // For task alt-out, if it ever happens
      return { icon: ArrowRight, color: undefined };
    }
    return { icon: ArrowRight, color: undefined };
  };

  const { icon: Icon, color: iconColor } = getIconData();

  const handleTypeToggle = useCallback((e: React.MouseEvent) => { // Added useCallback
    if (!isInput || isVirtualEndIn || isVirtualBeginOut) return; // Prevent toggling virtual nodes
    e.stopPropagation();
    const newType = step.type === 'ask' ? 'task' : 'ask';
    let newTitle = step.title.trim();
    if (newType === 'ask') {
      if (!newTitle.endsWith('?')) newTitle += '?';
    } else {
      newTitle = newTitle.replace(/\?+$/, '');
    }
    updateStep(step.id, { type: newType, title: newTitle });
  }, [isInput, isVirtualEndIn, isVirtualBeginOut, step.type, step.id, step.title, updateStep]);


  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Stop propagation for all clicks on handles
    if (isAltOut) {
      handleAltOutClick(stepId, e);
    } else if (isInput && !isVirtualEndIn) { 
      handleTypeToggle(e);
    } else if (canRestoreDefaultConnection) {
      updateStep(step.id, { alternativeTargetId: null });
    }
  }, [isAltOut, handleAltOutClick, stepId, isInput, isVirtualEndIn, handleTypeToggle, canRestoreDefaultConnection, step.id, updateStep]);


  return (
    <div 
      ref={getRef()}
      data-step-id={stepId}
      data-handle-type={type}
      className={cn(
        "absolute rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center touch-none transition-all",
        // Base style for all handles
        s("editor:node-handle"),
        
        // Overrides for virtual BEGIN OUT and END IN to make them black circles with white arrows
        (isVirtualBeginOut || isVirtualEndIn) && "bg-slate-900 border-transparent text-white",

        // Position and size classes
        (isInput && !isVirtualEndIn) && "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 cursor-pointer", // Regular input
        isVirtualEndIn && "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 cursor-pointer", // Virtual END input
        isVirtualBeginOut && "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-8", // Virtual BEGIN output
        (isOutput && !isVirtualBeginOut) && "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-8", // Regular output
        isAltOut && "top-1/2 -right-4 -translate-y-1/2 w-8 h-8",
        
        // Ensure that a task's default OUT with alt connection is also a pointer
        canRestoreDefaultConnection && "cursor-pointer", // Add pointer cursor

        // Specific styles for pending connections
        isAltOut && (isPending ? "ring-4 ring-blue-200 animate-pulse border-blue-400 text-blue-500" : ""),
        className
      )}
      onMouseDown={(e) => handleDragStart(stepId, type, e)}
      onTouchStart={(e) => handleDragStart(stepId, type, e)}
      onClick={handleClick} // Use the combined handleClick
    >
      {Icon && <ActionIcon icon={Icon} size={16} color={iconColor} />}
    </div>
  );
};
