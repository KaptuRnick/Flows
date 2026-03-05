import React from 'react';
import { X } from 'lucide-react';
import { Textarea } from '../atoms/Textarea';
import { ActionIcon } from '../atoms/ActionIcon';
import { useFlowEditor } from '../FlowEditorContext';
import { Point } from '../../../types';
import { cn } from '../../../lib/utils';

interface PointItemProps {
  stepId: string;
  point: Point;
  index: number;
}

export const PointItem: React.FC<PointItemProps> = ({ stepId, point, index }) => {
  const { 
    updatePoint, deletePoint, focusedPointId, focusTrigger, displaySteps,
    addPoint, setFocusedPointId, setFocusedStepId, setFocusTrigger 
  } = useFlowEditor();
  
  const step = displaySteps.find(s => s.id === stepId);
  const isAsk = step?.type === 'ask';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (point.text.trim() === '') {
        // Enter on empty point: delete point and exit step editing
        deletePoint(stepId, point.id);
        setFocusedPointId(null);
        setFocusedStepId(null);
      } else {
        // Enter on filled point: create new point below
        addPoint(stepId, index + 1);
      }
    } else if (e.key === 'Backspace' && point.text === '') {
      e.preventDefault();
      // Backspace on empty point: delete point and focus previous element
      deletePoint(stepId, point.id);
      
      if (index > 0 && step) {
        // Focus previous point
        const prevPoint = step.points[index - 1];
        setFocusedPointId(prevPoint.id);
        setFocusTrigger(prev => prev + 1);
      } else {
        // Focus step title
        setFocusedPointId(null);
        setFocusedStepId(stepId);
        setFocusTrigger(prev => prev + 1);
      }
    }
  };

  return (
    <div className="flex items-start gap-3 group/point">
      <div className={cn(
        "mt-2.5 w-1.5 h-1.5 rounded-full shrink-0",
        isAsk ? "bg-orange-300" : "bg-blue-300"
      )} />
      <div className="flex-1">
          <Textarea
              value={point.text}
              onChange={(e) => updatePoint(stepId, point.id, e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add details..."
              className={cn(
                "text-sm font-medium",
                isAsk ? "text-orange-900/70" : "text-blue-900/70"
              )}
              autoFocus={focusedPointId === point.id}
              focusTrigger={focusTrigger}
          />
      </div>
      <button 
          onClick={(e) => { e.stopPropagation(); deletePoint(stepId, point.id); }}
          className="p-1 text-slate-300 hover:text-red-400 opacity-0 group-hover/point:opacity-100 transition-all"
      >
          <ActionIcon icon={X} size={14} />
      </button>
    </div>
  );
};
