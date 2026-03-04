import React from 'react';
import { X } from 'lucide-react';
import { Textarea } from '../atoms/Textarea';
import { ActionIcon } from '../atoms/ActionIcon';
import { useFlowEditor } from '../FlowEditorContext';
import { Point } from '../../../types';

interface PointItemProps {
  stepId: string;
  point: Point;
  index: number;
}

export const PointItem: React.FC<PointItemProps> = ({ stepId, point, index }) => {
  const { updatePoint, deletePoint, focusedPointId, focusTrigger } = useFlowEditor();

  return (
    <div className="flex items-start gap-3 group/point">
      <div className="mt-2.5 w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 group-hover/point:bg-blue-400 transition-colors shrink-0" />
      <div className="flex-1">
          <Textarea
              value={point.text}
              onChange={(e) => updatePoint(stepId, point.id, e.target.value)}
              placeholder="Add details..."
              className="text-sm text-slate-600 dark:text-slate-400"
              autoFocus={focusedPointId === point.id}
              focusTrigger={focusTrigger}
          />
      </div>
      <button 
          onClick={(e) => { e.stopPropagation(); deletePoint(stepId, point.id); }}
          className="p-1 text-slate-200 hover:text-red-400 opacity-0 group-hover/point:opacity-100 transition-all"
      >
          <ActionIcon icon={X} size={14} />
      </button>
    </div>
  );
};
