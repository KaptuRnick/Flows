import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { useFlowEditor } from '../FlowEditorContext';
import { ActionIcon } from '../atoms/ActionIcon';

interface SVGLineProps {
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  color: string;
  type?: 'task' | 'ask' | 'begin' | 'end';
  isSwapped?: boolean;
  isAlternative?: boolean;
  path?: string;
  horizontalHit?: string;
  stepId?: string;
}

export const SVGLine: React.FC<SVGLineProps> = ({ 
  sx, sy, ex, ey, color, type, isSwapped, isAlternative, path, horizontalHit, stepId 
}) => {
  const { handleDragStart } = useFlowEditor();

  const finalPath = path || `M ${sx} ${sy} L ${ex} ${ey}`;
  const arrowhead = `M ${ex} ${ey} L ${ex - 4} ${ey - 8} L ${ex + 4} ${ey - 8} Z`;

  return (
    <g>
      {isAlternative && horizontalHit && (
        <path 
          d={horizontalHit} 
          stroke="transparent" 
          strokeWidth="20" 
          fill="none" 
          className="cursor-grab active:cursor-grabbing pointer-events-auto touch-none"
          onMouseDown={(e) => stepId && handleDragStart(stepId, 'alt-out', e)}
          onTouchStart={(e) => stepId && handleDragStart(stepId, 'alt-out', e)}
        />
      )}
      {isAlternative && (
        <path 
          d={finalPath} 
          stroke="transparent" 
          strokeWidth="20" 
          fill="none" 
          className="cursor-grab active:cursor-grabbing pointer-events-auto touch-none"
          onMouseDown={(e) => stepId && handleDragStart(stepId, 'alt-out', e)}
          onTouchStart={(e) => stepId && handleDragStart(stepId, 'alt-out', e)}
        />
      )}
      <path 
        d={finalPath} 
        stroke={color} 
        strokeWidth="2" 
        fill="none" 
        className="pointer-events-none"
      />
      <path 
        d={arrowhead} 
        fill={color} 
        className="pointer-events-none"
      />
    </g>
  );
};
