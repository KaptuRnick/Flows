import React from 'react';
import { useFlowEditor } from '../FlowEditorContext';
import { SVGLine } from '../molecules/SVGLine';

const hslToHex = (h: number, s: number, l: number) => {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

const getStepColor = (index: number) => {
  const hue = (index * 137.508) % 360;
  return hslToHex(hue, 85, 50);
};

export const SVGCanvas: React.FC = () => {
  const { 
    containerRef, displaySteps, bottomOutHandleRefs, topInHandleRefs, rightOutHandleRefs, 
    virtualEndId, dragSource, mousePos
  } = useFlowEditor();

  if (!containerRef.current) return null;
  const containerRect = containerRef.current.getBoundingClientRect();
  const scrollTop = containerRef.current.scrollTop;
  
  const baseHighwayX = containerRect.width - 20; 
  const cardWidth = containerRect.width * 0.75;
  const maxAllowedOffset = Math.max(0, baseHighwayX - cardWidth - 20);
  
  const getLaneOffset = (idx: number) => {
      const standardOffset = (idx % 10) * 8;
      return maxAllowedOffset < 72 ? (standardOffset / 72) * maxAllowedOffset : standardOffset;
  };

  return (
    <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 overflow-visible">
      {displaySteps.map((step, index) => {
        const lines = [];
        const color = getStepColor(index);

        const nextStep = displaySteps[index + 1];
        const showDefault = !!nextStep;

        if (showDefault && nextStep) {
           const bottomOutHandle = bottomOutHandleRefs.current[step.id];
           const nextTopInHandle = topInHandleRefs.current[nextStep.id];
           
           if (bottomOutHandle && nextTopInHandle) {
              const startRect = bottomOutHandle.getBoundingClientRect();
              const endRect = nextTopInHandle.getBoundingClientRect();

              const sx = startRect.left - containerRect.left + startRect.width / 2;
              const sy = startRect.top - containerRect.top + startRect.height / 2 + scrollTop;
              
              const ex = endRect.left - containerRect.left + endRect.width / 2;
              const ey = endRect.top - containerRect.top + endRect.height / 2 + scrollTop;
              
              lines.push(
                <SVGLine 
                  key={`default-${step.id}`}
                  sx={sx} sy={sy} ex={ex} ey={ey}
                  color={step.type === 'ask' ? (step.areAnswersSwapped ? '#ef4444' : '#22c55e') : '#94a3b8'}
                  type={step.type}
                  isSwapped={step.areAnswersSwapped}
                />
              );
           }
        }

        if (step.alternativeTargetId) {
           const rightOutHandle = rightOutHandleRefs.current[step.id];
           const targetId = step.alternativeTargetId === virtualEndId ? virtualEndId : step.alternativeTargetId;
           const targetStep = displaySteps.find(s => s.id === targetId);
           const targetTopInHandle = targetStep ? topInHandleRefs.current[targetStep.id] : null;
           
           if (rightOutHandle && targetTopInHandle) {
              const startRect = rightOutHandle.getBoundingClientRect();
              const endRect = targetTopInHandle.getBoundingClientRect();

              const sx = startRect.left - containerRect.left + startRect.width / 2;
              const sy = startRect.top - containerRect.top + startRect.height / 2 + scrollTop;
              const ex = endRect.left - containerRect.left + endRect.width / 2;
              const ey = endRect.top - containerRect.top + endRect.height / 2 + scrollTop;

              const isNextStep = displaySteps[index + 1]?.id === targetId;
              let path = '';
              let horizontalHit = '';
              if (isNextStep) {
                  const gutter = 24;
                  path = `M ${sx} ${sy} L ${sx + gutter} ${sy} L ${sx + gutter} ${ey - 16} L ${ex} ${ey - 16} L ${ex} ${ey}`;
                  horizontalHit = `M ${sx} ${sy} L ${sx + gutter} ${sy}`;
              } else {
                  const laneOffset = getLaneOffset(index);
                  const highwayX = baseHighwayX - laneOffset;
                  path = `M ${sx} ${sy} L ${highwayX} ${sy} L ${highwayX} ${ey - 20} L ${ex} ${ey - 20} L ${ex} ${ey}`;
                  horizontalHit = `M ${sx} ${sy} L ${highwayX} ${sy}`;
              }
              
              const lineColor = step.type === 'ask' ? (step.areAnswersSwapped ? '#22c55e' : '#ef4444') : color; 

              lines.push(
                <SVGLine 
                  key={`alt-${step.id}`}
                  sx={sx} sy={sy} ex={ex} ey={ey}
                  color={lineColor}
                  type={step.type}
                  isSwapped={step.areAnswersSwapped}
                  isAlternative
                  path={path}
                  horizontalHit={horizontalHit}
                  stepId={step.id}
                />
              );
           }
        }
        return lines;
      })}

      {dragSource && mousePos && dragSource.type !== 'step' && (
         (() => {
           const step = displaySteps.find(s => s.id === dragSource.stepId);
           if (!step) return null;
           let hx, hy;
           if (dragSource.type === 'alt-out') {
              const handle = rightOutHandleRefs.current[step.id];
              if (!handle) return null;
              const rect = handle.getBoundingClientRect();
              hx = rect.left - containerRect.left + rect.width / 2;
              hy = rect.top - containerRect.top + rect.height / 2 + scrollTop;
           } else if (dragSource.type === 'output') {
              const handle = bottomOutHandleRefs.current[step.id];
              if (!handle) return null;
              const rect = handle.getBoundingClientRect();
              hx = rect.left - containerRect.left + rect.width / 2;
              hy = rect.top - containerRect.top + rect.height / 2 + scrollTop;
           } else {
              const handle = topInHandleRefs.current[step.id];
              if (!handle) return null;
              const rect = handle.getBoundingClientRect();
              hx = rect.left - containerRect.left + rect.width / 2;
              hy = rect.top - containerRect.top + rect.height / 2 + scrollTop;
           }
           const path = `M ${hx} ${hy} L ${mousePos.x} ${mousePos.y}`;
           return <path d={path} stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5" fill="none" />;
         })()
      )}
    </svg>
  );
};
