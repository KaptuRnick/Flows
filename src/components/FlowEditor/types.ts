import React from 'react';
import { Step, Point, Flow } from '../../types';

export type DragSourceType = 'input' | 'output' | 'alt-out' | 'step';

export interface DragSource {
  stepId: string;
  type: DragSourceType;
}

export interface FlowEditorContextType {
  // Data
  flow: Flow;
  steps: Step[];
  displaySteps: Step[];
  reachableSteps: Set<string>;
  
  // State
  focusedStepId: string | null;
  focusedPointId: string | null;
  focusTrigger: number;
  dragSource: DragSource | null;
  dragTarget: string | null;
  dropIndex: number | null;
  mousePos: { x: number; y: number } | null;
  pendingConnectionSource: string | null;
  isDirty: boolean;
  isGlobalDragging: boolean;
  
  // History State
  canUndo: boolean;
  canRedo: boolean;
  
  // Actions
  setFocusedStepId: (id: string | null) => void;
  setFocusedPointId: (id: string | null) => void;
  setFocusTrigger: React.Dispatch<React.SetStateAction<number>>;
  setDragSource: (source: DragSource | null) => void;
  setDragTarget: (id: string | null) => void;
  setDropIndex: (index: number | null) => void;
  setMousePos: (pos: { x: number; y: number } | null) => void;
  setPendingConnectionSource: (id: string | null) => void;
  setIsDirty: (isDirty: boolean) => void;
  setIsGlobalDragging: (isDragging: boolean) => void;
  
  // History Actions
  undo: () => void;
  redo: () => void;
  saveCheckpoint: () => void;
  
  // Business Logic Actions
  updateFlow: (flow: Flow) => void;
  saveSteps: (newSteps: Step[]) => void;
  addStep: (type: 'task' | 'ask', index?: number) => void;
  updateStep: (id: string, updates: Partial<Step>, saveHistory?: boolean) => void;
  deleteStep: (id: string) => void;
  addPoint: (stepId: string, index?: number) => void;
  updatePoint: (stepId: string, pointId: string, text: string) => void;
  deletePoint: (stepId: string, pointId: string) => void;
  deleteFlow: (id: string) => void;
  handleDragStart: (stepId: string, type: DragSourceType, e: React.MouseEvent | React.TouchEvent) => void;
  handleDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  handleDragEnd: () => void;
  handleAltOutClick: (stepId: string, e: React.MouseEvent) => void;
  handleStepClick: (stepId: string) => void;
  persistChanges: () => void;
  onBack: () => void;
  
  // Refs & UI
  containerRef: React.RefObject<HTMLDivElement>;
  stepRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  topInHandleRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  bottomOutHandleRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  rightOutHandleRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  forceUpdate: () => void;
  
  // Constants
  virtualBeginId: string;
  virtualEndId: string;
}
