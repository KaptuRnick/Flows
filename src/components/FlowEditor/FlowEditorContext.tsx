import React, { createContext, useContext, useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Step, Point, Flow } from '../../types';
import { useApp } from '../../store';
import { FlowEditorContextType, DragSource, DragSourceType } from './types';

const FlowEditorContext = createContext<FlowEditorContextType | null>(null);

export const useFlowEditor = () => {
  const context = useContext(FlowEditorContext);
  if (!context) {
    throw new Error('useFlowEditor must be used within a FlowEditorProvider');
  }
  return context;
};

interface FlowEditorProviderProps {
  flowId: string;
  onBack: () => void;
  children: React.ReactNode;
}

export const FlowEditorProvider: React.FC<FlowEditorProviderProps> = ({ flowId, onBack, children }) => {
  const { flows, updateFlow: appUpdateFlow, deleteFlow: appDeleteFlow } = useApp();
  const flow = flows.find(f => f.id === flowId);
  
  const [steps, setSteps] = useState<Step[]>(flow?.steps || []);
  const [flowName, setFlowName] = useState(flow?.name || '');
  const [focusedStepId, setFocusedStepId] = useState<string | null>(null);
  const [focusedPointId, setFocusedPointId] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [dragSource, setDragSource] = useState<DragSource | null>(null);
  const [dragTarget, setDragTarget] = useState<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number, y: number } | null>(null);
  const [pendingConnectionSource, setPendingConnectionSource] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isGlobalDragging, setIsGlobalDragging] = useState(false);
  
  const virtualBeginId = 'virtual-begin';
  const virtualEndId = 'virtual-end';

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const topInHandleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const bottomOutHandleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const rightOutHandleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollSpeedRef = useRef(0);
  const scrollRequestRef = useRef<number>();
  const lastPointerPos = useRef({ x: 0, y: 0 });

  // Force update for SVG redraw
  const [, setTick] = useState(0);
  const forceUpdate = useCallback(() => setTick(n => n + 1), []);

  // Sync steps with flow only once on mount
  useEffect(() => {
    if (flow && steps.length === 0) {
      const cleanSteps = flow.steps.filter(s => s.type !== 'begin' && s.type !== 'end');
      setSteps(cleanSteps);
      setFlowName(flow.name);
    }
  }, [flow]);

  // Redraw lines on resize and mount
  useEffect(() => {
    const handleResize = () => forceUpdate();
    window.addEventListener('resize', handleResize);
    
    // Initial redraw after a short delay to ensure DOM is ready
    const timer = setTimeout(forceUpdate, 100);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, [forceUpdate]);

  // Auto-scroll logic
  const startAutoScroll = useCallback(() => {
    if (scrollRequestRef.current) return;
    const scroll = () => {
      if (containerRef.current && scrollSpeedRef.current !== 0) {
        containerRef.current.scrollTop += scrollSpeedRef.current;
        
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
          x: lastPointerPos.current.x - rect.left,
          y: lastPointerPos.current.y - rect.top + containerRef.current.scrollTop
        });

        forceUpdate();
      }
      scrollRequestRef.current = requestAnimationFrame(scroll);
    };
    scrollRequestRef.current = requestAnimationFrame(scroll);
  }, [forceUpdate]);

  const stopAutoScroll = useCallback(() => {
    if (scrollRequestRef.current) {
      cancelAnimationFrame(scrollRequestRef.current);
      scrollRequestRef.current = undefined;
    }
    scrollSpeedRef.current = 0;
  }, []);

  const displaySteps = useMemo(() => {
    const beginStep: Step = {
      id: virtualBeginId,
      type: 'begin',
      title: 'BEGIN',
      points: [],
      alternativeTargetId: null,
      index: 0
    };
    const endStep: Step = {
      id: virtualEndId,
      type: 'end',
      title: 'END',
      points: [],
      alternativeTargetId: null,
      index: steps.length + 1
    };
    const filteredSteps = steps.filter(s => s.type !== 'begin' && s.type !== 'end');
    return [beginStep, ...filteredSteps, endStep];
  }, [steps]);

  const reachableSteps = useMemo(() => {
    if (displaySteps.length === 0) return new Set<string>();
    
    const reachable = new Set<string>();
    const queue = [displaySteps[0].id];
    reachable.add(displaySteps[0].id);
    
    const stepMap = new Map<string, { step: Step, index: number }>();
    displaySteps.forEach((s, i) => stepMap.set(s.id, { step: s, index: i }));

    while (queue.length > 0) {
        const currentId = queue.shift()!;
        const current = stepMap.get(currentId);
        if (!current) continue;
        
        const { step, index } = current;
        
        // Logic for TASK: if it has an alternativeTargetId, the default connection is disabled.
        // Logic for ASK: it always has both paths (default and alternative).
        const hasActiveAlternative = !!step.alternativeTargetId;
        const nextStep = displaySteps[index + 1];
        const isTask = step.type === 'task' || step.type === 'begin';
        
        // Default connection is active if it exists AND (it's not a task with an active alternative)
        const isDefaultActive = nextStep && !(isTask && hasActiveAlternative);

        if (isDefaultActive && nextStep) {
            if (!reachable.has(nextStep.id)) {
                reachable.add(nextStep.id);
                queue.push(nextStep.id);
            }
        }

        if (hasActiveAlternative && step.alternativeTargetId) {
            const targetId = step.alternativeTargetId === virtualEndId ? virtualEndId : step.alternativeTargetId;
            if (!reachable.has(targetId)) {
                reachable.add(targetId);
                queue.push(targetId);
            }
        }
    }
    return reachable;
  }, [displaySteps]);

  const saveSteps = useCallback((newSteps: Step[]) => {
    const reindexedSteps = newSteps.map((s, i) => ({
        ...s,
        index: i + 1
    }));
    setSteps(reindexedSteps);
    setIsDirty(true);
  }, []);

  const addStep = useCallback((type: 'task' | 'ask', index?: number) => {
    const newId = uuidv4();
    const newStep: Step = {
      id: newId,
      type,
      title: '',
      points: [],
      alternativeTargetId: null,
      index: 0,
      original_visual: null,
      user_visual: null
    };
    
    const currentSteps = steps.filter(s => s.type !== 'begin' && s.type !== 'end');
    setFocusedStepId(newId);
    setFocusTrigger(prev => prev + 1);
    
    if (index !== undefined) {
        const newSteps = [...currentSteps];
        newSteps.splice(index, 0, newStep);
        saveSteps(newSteps);
    } else {
        saveSteps([...currentSteps, newStep]);
    }

    setTimeout(() => {
        const el = stepRefs.current[newId];
        const container = containerRef.current;
        if (el && container) {
            const containerRect = container.getBoundingClientRect();
            const elRect = el.getBoundingClientRect();
            const relativeTop = elRect.top - containerRect.top + container.scrollTop;
            container.scrollTo({ top: relativeTop - 20, behavior: 'smooth' });
        }
    }, 150);
  }, [steps, saveSteps]);

  const updateStep = useCallback((id: string, updates: Partial<Step>) => {
    if (id === virtualBeginId || id === virtualEndId) return;
    
    let finalUpdates = { ...updates };
    if (updates.title !== undefined) {
      const isAsk = updates.title.trim().endsWith('?');
      const newType = isAsk ? 'ask' : 'task';
      finalUpdates.type = newType;
      
      // If it becomes a task, reset alternativeTargetId to default
      if (newType === 'task') {
        finalUpdates.alternativeTargetId = null;
      }
    }
    
    saveSteps(steps.map(s => s.id === id ? { ...s, ...finalUpdates } : s));
  }, [steps, saveSteps]);

  const deleteStep = useCallback((id: string) => {
    if (id === virtualBeginId || id === virtualEndId) {
        alert("The BEGIN and END steps cannot be deleted.");
        return;
    }
    saveSteps(steps.filter(s => s.id !== id).map(s => {
      if (s.alternativeTargetId === id) {
        return { ...s, alternativeTargetId: null };
      }
      return s;
    }));
  }, [steps, saveSteps]);

  const addPoint = useCallback((stepId: string, index?: number) => {
    const step = steps.find(s => s.id === stepId);
    if (!step) return;
    const newId = uuidv4();
    const newPoint: Point = { id: newId, text: '' };
    const newPoints = [...step.points];
    if (index !== undefined) newPoints.splice(index, 0, newPoint);
    else newPoints.push(newPoint);
    updateStep(stepId, { points: newPoints });
    setFocusedPointId(newId);
    setFocusTrigger(prev => prev + 1);
  }, [steps, updateStep]);

  const updatePoint = useCallback((stepId: string, pointId: string, text: string) => {
    const step = steps.find(s => s.id === stepId);
    if (!step) return;
    updateStep(stepId, {
      points: step.points.map(p => p.id === pointId ? { ...p, text } : p)
    });
  }, [steps, updateStep]);

  const deletePoint = useCallback((stepId: string, pointId: string) => {
    const step = steps.find(s => s.id === stepId);
    if (!step) return;
    updateStep(stepId, {
      points: step.points.filter(p => p.id !== pointId)
    });
  }, [steps, updateStep]);

  const handleDragStart = useCallback((stepId: string, type: DragSourceType, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if ('touches' in e) {
      // Prevent default only for touch to stop native scroll
      if (e.cancelable) e.preventDefault();
    }
    
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if ((stepId === virtualBeginId || stepId === virtualEndId) && type === 'step') return;
    if (type === 'input' || type === 'output') return;

    setDragSource({ stepId, type });
    setIsGlobalDragging(true); // Enable global dragging state
    
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    lastPointerPos.current = { x: clientX, y: clientY };
    startAutoScroll();
    
    if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({ x: clientX - rect.left, y: clientY - rect.top + containerRef.current.scrollTop });
    }
  }, [startAutoScroll]);

  const handleDragMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!dragSource || !containerRef.current) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    lastPointerPos.current = { x: clientX, y: clientY };
    
    const rect = containerRef.current.getBoundingClientRect();
    const scrollTop = containerRef.current.scrollTop;
    setMousePos({ x: clientX - rect.left, y: clientY - rect.top + scrollTop });

    const threshold = 120;
    const maxSpeed = 25;
    const relativeY = clientY - rect.top;
    
    if (relativeY < threshold) {
      const factor = Math.pow((threshold - Math.max(0, relativeY)) / threshold, 1.5);
      scrollSpeedRef.current = -factor * maxSpeed;
    } else if (relativeY > rect.height - threshold) {
      const factor = Math.pow((Math.min(rect.height, relativeY) - (rect.height - threshold)) / threshold, 1.5);
      scrollSpeedRef.current = factor * maxSpeed;
    } else {
      scrollSpeedRef.current = 0;
    }

    if (dragSource.type === 'step') {
        const y = clientY - rect.top + scrollTop;
        let newIndex = displaySteps.length;
        for (let i = 0; i < displaySteps.length; i++) {
            const stepEl = stepRefs.current[displaySteps[i].id];
            if (stepEl) {
                const stepRect = stepEl.getBoundingClientRect();
                const stepMiddleY = (stepRect.top - rect.top + scrollTop) + stepRect.height / 2;
                if (y < stepMiddleY) { newIndex = i; break; }
            }
        }
        setDropIndex(newIndex);
        return;
    }

    const elements = document.elementsFromPoint(clientX, clientY);
    const handleEl = elements.find(el => el.hasAttribute('data-handle-type'));
    if (handleEl) {
       const stepId = handleEl.getAttribute('data-step-id');
       const type = handleEl.getAttribute('data-handle-type');
       if (stepId && stepId !== dragSource.stepId) {
          if (dragSource.type === 'alt-out' && type === 'input') {
             setDragTarget(stepId);
             return;
          }
       }
    }

    const stepEl = elements.find(el => el.hasAttribute('data-step-id'));
    if (stepEl) {
      const targetId = stepEl.getAttribute('data-step-id');
      if (targetId && targetId !== dragSource.stepId) setDragTarget(targetId);
      else if (targetId === dragSource.stepId) setDragTarget(dragSource.stepId);
      else setDragTarget(null);
    } else setDragTarget(null);
  }, [dragSource, displaySteps]);

  const handleDragEnd = useCallback(() => {
    stopAutoScroll();
    setIsGlobalDragging(false); // Disable global dragging state
    
    if (dragSource?.type === 'step' && dropIndex !== null) {
        let adjustedDropIndex = Math.max(1, dropIndex);
        adjustedDropIndex = Math.min(displaySteps.length - 1, adjustedDropIndex);
        const targetStepsIndex = adjustedDropIndex - 1;
        const oldStepsIndex = steps.findIndex(s => s.id === dragSource.stepId);
        if (oldStepsIndex !== -1 && oldStepsIndex !== targetStepsIndex) {
            const newSteps = [...steps];
            const [movedStep] = newSteps.splice(oldStepsIndex, 1);
            newSteps.splice(targetStepsIndex, 0, movedStep);
            saveSteps(newSteps);
        }
    } else if (dragSource && dragTarget) {
      if (dragSource.type === 'alt-out') {
        if (dragTarget === dragSource.stepId) {
           updateStep(dragSource.stepId, { alternativeTargetId: null });
        } else {
          if (dragTarget === virtualBeginId) {
              alert("Cannot connect to BEGIN.");
              setDragSource(null); setDragTarget(null); setDropIndex(null); setMousePos(null);
              return;
          }
          const finalTargetId = dragTarget;
          const sourceIndex = displaySteps.findIndex(s => s.id === dragSource.stepId);
          const targetIndex = displaySteps.findIndex(s => s.id === finalTargetId);
          const sourceStep = displaySteps[sourceIndex];
          if (sourceStep?.type === 'task' && targetIndex <= sourceIndex) alert("Tasks cannot loop backwards.");
          else if (targetIndex === sourceIndex + 1) updateStep(dragSource.stepId, { alternativeTargetId: null });
          else updateStep(dragSource.stepId, { alternativeTargetId: finalTargetId });
        }
      }
    }
    setDragSource(null); setDragTarget(null); setDropIndex(null); setMousePos(null);
  }, [dragSource, dragTarget, dropIndex, displaySteps, steps, saveSteps, updateStep, stopAutoScroll]);

  const handleAltOutClick = useCallback((stepId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setPendingConnectionSource(prev => prev === stepId ? null : stepId);
  }, []);

  const handleStepClick = useCallback((stepId: string) => {
      if (pendingConnectionSource) {
          if (pendingConnectionSource === stepId) { setPendingConnectionSource(null); return; }
          if (stepId === virtualBeginId) { alert("Cannot connect to BEGIN."); return; }
          const sourceIndex = displaySteps.findIndex(s => s.id === pendingConnectionSource);
          const targetIndex = displaySteps.findIndex(s => s.id === stepId);
          const sourceStep = displaySteps[sourceIndex];
          if (sourceStep?.type === 'task' && targetIndex <= sourceIndex) alert("Tasks cannot loop backwards.");
          else if (targetIndex === sourceIndex + 1) { updateStep(pendingConnectionSource, { alternativeTargetId: null }); setPendingConnectionSource(null); }
          else { updateStep(pendingConnectionSource, { alternativeTargetId: stepId }); setPendingConnectionSource(null); }
      }
  }, [pendingConnectionSource, displaySteps, updateStep]);

  if (!flow) return null;

  const updateFlow = useCallback((updatedFlow: Flow) => {
    setIsDirty(true);
    setFlowName(updatedFlow.name);
  }, []);

  const persistChanges = useCallback(() => {
    if (flow) {
      appUpdateFlow({
        ...flow,
        name: flowName,
        steps: steps.map((s, i) => ({ ...s, index: i + 1 }))
      });
      setIsDirty(false);
    }
  }, [flow, flowName, steps, appUpdateFlow]);

  const contextValue: FlowEditorContextType = {
    flow: flow ? { ...flow, name: flowName, steps } : flow!, 
    steps, displaySteps, reachableSteps,
    focusedStepId, focusedPointId, focusTrigger, dragSource, dragTarget, dropIndex, mousePos, pendingConnectionSource, isDirty,
    isGlobalDragging, // Expose global dragging state
    setFocusedStepId, setFocusedPointId, setFocusTrigger, setDragSource, setDragTarget, setDropIndex, setMousePos, setPendingConnectionSource, setIsDirty,
    setIsGlobalDragging, // Expose setter
    updateFlow, saveSteps, addStep, updateStep, deleteStep, addPoint, updatePoint, deletePoint, deleteFlow: appDeleteFlow,
    handleDragStart, handleDragMove, handleDragEnd, handleAltOutClick, handleStepClick,
    containerRef, stepRefs, topInHandleRefs, bottomOutHandleRefs, rightOutHandleRefs, forceUpdate,
    virtualBeginId, virtualEndId, persistChanges, onBack
  };

  return (
    <FlowEditorContext.Provider value={contextValue}>
      {children}
    </FlowEditorContext.Provider>
  );
};
