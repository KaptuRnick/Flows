import React, { createContext, useContext, useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Step, Point, Flow } from '../../types';
import { useApp } from '../../store';
import { FlowEditorContextType, DragSource, DragSourceType, ConnectionMenuState } from './types';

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

  const [connectionMenu, setConnectionMenu] = useState<ConnectionMenuState>({ isOpen: false, sourceStepId: null });
  
  const [past, setPast] = useState<Step[][]>([]);
  const [future, setFuture] = useState<Step[][]>([]);

  const virtualBeginId = 'virtual-begin';
  const virtualEndId = 'virtual-end';

  const containerRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const topInHandleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const bottomOutHandleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const rightOutHandleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollSpeedRef = useRef(0);
  const scrollRequestRef = useRef<number>();
  const lastPointerPos = useRef({ x: 0, y: 0 });

  const [, setTick] = useState(0);
  const forceUpdate = useCallback(() => setTick(n => n + 1), []);

  useEffect(() => {
    if (flow && steps.length === 0) {
      const cleanSteps = flow.steps.filter(s => s.type !== 'begin' && s.type !== 'end');
      setSteps(cleanSteps);
      setFlowName(flow.name);
    }
  }, [flow]);

  const saveCheckpoint = useCallback(() => {
    setPast(prev => {
      const lastState = prev[prev.length - 1];
      if (lastState && JSON.stringify(lastState) === JSON.stringify(steps)) return prev;
      const newPast = [...prev, JSON.parse(JSON.stringify(steps))];
      if (newPast.length > 50) return newPast.slice(newPast.length - 50);
      return newPast;
    });
    setFuture([]);
  }, [steps]);

  const undo = useCallback(() => {
    let targetIndex = past.length - 1;
    while (targetIndex >= 0 && JSON.stringify(past[targetIndex]) === JSON.stringify(steps)) {
      targetIndex--;
    }
    if (targetIndex < 0) return;
    const previous = past[targetIndex];
    const newPast = past.slice(0, targetIndex);
    setFuture(prev => [JSON.parse(JSON.stringify(steps)), ...prev]);
    setSteps(previous);
    setPast(newPast);
    setIsDirty(true);
  }, [past, steps]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    setPast(prev => [...prev, JSON.parse(JSON.stringify(steps))]);
    setSteps(next);
    setFuture(newFuture);
    setIsDirty(true);
  }, [future, steps]);

  const canUndo = useMemo(() => past.some(s => JSON.stringify(s) !== JSON.stringify(steps)), [past, steps]);
  const canRedo = useMemo(() => future.length > 0, [future]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) redo(); else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        redo();
      } else if (e.key === 'Escape' && connectionMenu.isOpen) {
        closeConnectionMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, connectionMenu.isOpen]);

  useEffect(() => {
    const handleResize = () => forceUpdate();
    window.addEventListener('resize', handleResize);
    const timer = setTimeout(forceUpdate, 100);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, [forceUpdate]);

  const startAutoScroll = useCallback(() => {
    if (scrollRequestRef.current) return;
    const scroll = () => {
      if (containerRef.current && scrollSpeedRef.current !== 0) {
        containerRef.current.scrollTop += scrollSpeedRef.current;
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({ x: lastPointerPos.current.x - rect.left, y: lastPointerPos.current.y - rect.top + containerRef.current.scrollTop });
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
    const beginStep: Step = { id: virtualBeginId, type: 'begin', title: 'BEGIN', points: [], alternativeTargetId: null, index: 0 };
    const endStep: Step = { id: virtualEndId, type: 'end', title: 'END', points: [], alternativeTargetId: null, index: steps.length + 1 };
    return [beginStep, ...steps.map((s, i) => ({ ...s, index: i + 1 })), endStep];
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
      const hasActiveAlternative = !!step.alternativeTargetId;
      const nextStep = displaySteps[index + 1];
      const isTask = step.type === 'task' || step.type === 'begin';
      const isDefaultActive = nextStep && !(isTask && hasActiveAlternative);
      if (isDefaultActive && nextStep) {
        if (!reachable.has(nextStep.id)) { reachable.add(nextStep.id); queue.push(nextStep.id); }
      }
      if (hasActiveAlternative && step.alternativeTargetId) {
        const targetId = step.alternativeTargetId === virtualEndId ? virtualEndId : step.alternativeTargetId;
        if (!reachable.has(targetId)) { reachable.add(targetId); queue.push(targetId); }
      }
    }
    return reachable;
  }, [displaySteps]);

  const saveSteps = useCallback((newSteps: Step[]) => {
    const reindexedSteps = newSteps.map((s, i) => ({ ...s, index: i + 1 }));
    setSteps(reindexedSteps);
    setIsDirty(true);
  }, []);

  const addStep = useCallback((type: 'task' | 'ask', index?: number) => {
    saveCheckpoint();
    const newId = uuidv4();
    const newStep: Step = { id: newId, type, title: '', points: [], alternativeTargetId: null, index: 0, original_visual: null, user_visual: null };
    setFocusedStepId(newId);
    setFocusTrigger(prev => prev + 1);
    const currentSteps = steps.filter(s => s.type !== 'begin' && s.type !== 'end');
    if (index !== undefined) {
      const newSteps = [...currentSteps];
      newSteps.splice(index, 0, newStep);
      saveSteps(newSteps);
    } else {
      saveSteps([...currentSteps, newStep]);
    }
    setTimeout(() => {
      const el = stepRefs.current[newId];
      if (el && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        containerRef.current.scrollTo({ top: elRect.top - containerRect.top + containerRef.current.scrollTop - 20, behavior: 'smooth' });
      }
    }, 150);
  }, [steps, saveSteps, saveCheckpoint]);

  const updateStep = useCallback((id: string, updates: Partial<Step>, saveHistory: boolean = false) => {
    if (id === virtualBeginId || id === virtualEndId) return;
    if (saveHistory) saveCheckpoint();
    let finalUpdates = { ...updates };
    if (updates.title !== undefined) {
      const isAsk = updates.title.trim().endsWith('?');
      finalUpdates.type = isAsk ? 'ask' : 'task';
      if (finalUpdates.type === 'task') finalUpdates.alternativeTargetId = null;
    }
    saveSteps(steps.map(s => s.id === id ? { ...s, ...finalUpdates } : s));
  }, [steps, saveSteps, saveCheckpoint]);

  const deleteStep = useCallback((id: string) => {
    if (id === virtualBeginId || id === virtualEndId) return;
    saveCheckpoint();
    saveSteps(steps.filter(s => s.id !== id).map(s => {
      if (s.alternativeTargetId === id) return { ...s, alternativeTargetId: null };
      return s;
    }));
  }, [steps, saveSteps, saveCheckpoint]);

  const addPoint = useCallback((stepId: string, index?: number) => {
    saveCheckpoint();
    const step = steps.find(s => s.id === stepId);
    if (!step) return;
    const newId = uuidv4();
    const newPoint: Point = { id: newId, text: '' };
    const newPoints = [...step.points];
    if (index !== undefined) newPoints.splice(index, 0, newPoint); else newPoints.push(newPoint);
    updateStep(stepId, { points: newPoints });
    setFocusedPointId(newId);
    setFocusTrigger(prev => prev + 1);
  }, [steps, updateStep, saveCheckpoint]);

  const updatePoint = useCallback((stepId: string, pointId: string, text: string) => {
    const step = steps.find(s => s.id === stepId);
    if (!step) return;
    updateStep(stepId, { points: step.points.map(p => p.id === pointId ? { ...p, text } : p) });
  }, [steps, updateStep]);

  const deletePoint = useCallback((stepId: string, pointId: string) => {
    saveCheckpoint();
    const step = steps.find(s => s.id === stepId);
    if (!step) return;
    updateStep(stepId, { points: step.points.filter(p => p.id !== pointId) });
  }, [steps, updateStep, saveCheckpoint]);

  const openConnectionMenu = useCallback((sourceStepId: string) => {
    setConnectionMenu({ isOpen: true, sourceStepId });
  }, []);

  const closeConnectionMenu = useCallback(() => {
    setConnectionMenu({ isOpen: false, sourceStepId: null });
  }, []);

  const handleMenuConnectionSelect = useCallback((targetId: string | null) => {
    if (connectionMenu.sourceStepId) {
      saveCheckpoint();
      updateStep(connectionMenu.sourceStepId, { alternativeTargetId: targetId });
    }
    closeConnectionMenu();
  }, [connectionMenu.sourceStepId, updateStep, saveCheckpoint, closeConnectionMenu]);

  const handleDragStart = useCallback((stepId: string, type: DragSourceType, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if ('touches' in e && e.cancelable) e.preventDefault();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if ((stepId === virtualBeginId || stepId === virtualEndId) && type === 'step') return;
    
    setDragSource({ stepId, type });
    setIsGlobalDragging(true);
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
    const threshold = 120, maxSpeed = 25;
    const relativeY = clientY - rect.top;
    if (relativeY < threshold) scrollSpeedRef.current = -Math.pow((threshold - Math.max(0, relativeY)) / threshold, 1.5) * maxSpeed;
    else if (relativeY > rect.height - threshold) scrollSpeedRef.current = Math.pow((Math.min(rect.height, relativeY) - (rect.height - threshold)) / threshold, 1.5) * maxSpeed;
    else scrollSpeedRef.current = 0;
    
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

    // NEW/RESTORED: Detect target handle for connections
    const elements = document.elementsFromPoint(clientX, clientY);
    const handleEl = elements.find(el => el.hasAttribute('data-handle-type'));
    if (handleEl) {
      const stepId = handleEl.getAttribute('data-step-id');
      const type = handleEl.getAttribute('data-handle-type');
      if (stepId && stepId !== dragSource.stepId && (dragSource.type === 'alt-out' || dragSource.type === 'output') && type === 'input') {
        setDragTarget(stepId);
        return;
      }
    }
    setDragTarget(null);
  }, [dragSource, displaySteps]);

  const handleDragEnd = useCallback(() => {
    stopAutoScroll();
    setIsGlobalDragging(false);
    if (dragSource?.type === 'step' && dropIndex !== null) {
      let adjustedDropIndex = Math.max(1, Math.min(displaySteps.length - 1, dropIndex));
      const targetStepsIndex = adjustedDropIndex - 1;
      const oldStepsIndex = steps.findIndex(s => s.id === dragSource.stepId);
      if (oldStepsIndex !== -1 && oldStepsIndex !== targetStepsIndex) {
        saveCheckpoint();
        const newSteps = [...steps];
        const [movedStep] = newSteps.splice(oldStepsIndex, 1);
        newSteps.splice(targetStepsIndex, 0, movedStep);
        saveSteps(newSteps);
      }
    } else if (dragSource && dragTarget) {
      if (dragSource.type === 'alt-out' || dragSource.type === 'output') {
        if (dragTarget === virtualBeginId) alert("Cannot connect to BEGIN.");
        else {
          saveCheckpoint();
          updateStep(dragSource.stepId, { alternativeTargetId: dragTarget });
        }
      }
    }
    setDragSource(null); setDragTarget(null); setDropIndex(null); setMousePos(null);
  }, [dragSource, dragTarget, dropIndex, displaySteps, steps, saveSteps, updateStep, stopAutoScroll, saveCheckpoint]);

  const handleAltOutClick = useCallback((stepId: string) => {
      openConnectionMenu(stepId);
  }, [openConnectionMenu]);

  const handleStepClick = useCallback(() => {}, []);

  if (!flow) return null;

  const updateFlow = useCallback((updatedFlow: Flow) => {
    setIsDirty(true);
    setFlowName(updatedFlow.name);
  }, []);

  const persistChanges = useCallback(() => {
    if (flow) {
      appUpdateFlow({ ...flow, name: flowName, steps: steps.map((s, i) => ({ ...s, index: i + 1 })) });
      setIsDirty(false);
    }
  }, [flow, flowName, steps, appUpdateFlow]);

  const connectionMenuOptions = useMemo(() => {
    if (!connectionMenu.isOpen || !connectionMenu.sourceStepId) return [];
    const sourceStepIndex = displaySteps.findIndex(s => s.id === connectionMenu.sourceStepId);
    const sourceStep = displaySteps[sourceStepIndex];
    if (!sourceStep) return [];

    if (sourceStep.type === 'task') {
      return displaySteps.slice(sourceStepIndex + 2);
    }

    if (sourceStep.type === 'ask') {
      return displaySteps.filter((s, i) => 
        s.id !== virtualBeginId && 
        i !== sourceStepIndex && 
        i !== sourceStepIndex + 1
      );
    }

    return [];

  }, [connectionMenu.isOpen, connectionMenu.sourceStepId, displaySteps, virtualBeginId]);

  const contextValue: FlowEditorContextType = {
    flow: flow ? { ...flow, name: flowName, steps } : flow!,
    steps, displaySteps, reachableSteps,
    focusedStepId, focusedPointId, focusTrigger, dragSource, dragTarget, dropIndex, mousePos, pendingConnectionSource, isDirty, isGlobalDragging,
    connectionMenu, connectionMenuOptions,
    canUndo, canRedo,
    setFocusedStepId, setFocusedPointId, setFocusTrigger, setDragSource, setDragTarget, setDropIndex, setMousePos, setPendingConnectionSource, setIsDirty, setIsGlobalDragging,
    openConnectionMenu, closeConnectionMenu, handleMenuConnectionSelect,
    undo, redo, saveCheckpoint,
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
