import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Flow, Todo, Step, Point, TodoStepState, UserPreferences, DefaultFlowView, DefaultTodoView } from './types';
import { v4 as uuidv4 } from 'uuid';
import { FlowRepository, TodoRepository, HistoryEntry } from './services/storage';
import { getDefaultFlows } from './services/flowLoader';
import { AnalyticsService } from './services/analyticsService';

interface AppContextType {
  flows: Flow[];
  todos: Todo[];
  history: HistoryEntry[];
  addFlow: (name: string) => string;
  importFlow: (flow: Flow) => string;
  updateFlow: (flow: Flow) => void;
  deleteFlow: (id: string) => void;
  startTodo: (flowIdOrFlow: string | Flow) => string | undefined;
  updateTodo: (todo: Todo) => void;
  deleteTodo: (id: string) => void;
  archiveTodo: (todo: Todo, accuracyScore?: number) => void;
  clearHistory: () => void;
  exportFlow: (flow: Flow) => void;
  shareModal: {
    isOpen: boolean;
    type: 'flow' | 'todo' | null;
    id: string | null;
  };
  openShareModal: (type: 'flow' | 'todo', id: string) => void;
  closeShareModal: () => void;
  activeSubTabIndex: number;
  setActiveSubTabIndex: (index: number) => void;
  preferences: UserPreferences;
  updatePreferences: (newPreferences: UserPreferences) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_PREFERENCES: UserPreferences = {
  defaultFlowView: 'personal',
  defaultTodoView: 'active',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeSubTabIndex, setActiveSubTabIndex] = useState(0);
  const [shareModal, setShareModal] = useState<{ isOpen: boolean, type: 'flow' | 'todo' | null, id: string | null }>({
    isOpen: false,
    type: null,
    id: null
  });
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);

  // Load data and preferences on initial mount
  useEffect(() => {
    const loadData = async () => {
      let loadedFlows = await FlowRepository.getAllFlows();
      
      // If no flows exist, load defaults
      if (loadedFlows.length === 0) {
        const defaults = getDefaultFlows();
        for (const flow of defaults) {
            await FlowRepository.saveFlow(flow);
        }
        loadedFlows = await FlowRepository.getAllFlows();
      }

      const loadedTodos = await TodoRepository.getAllTodos();
      const loadedHistory = TodoRepository.getHistory();
      setFlows(loadedFlows);
      setTodos(loadedTodos);
      setHistory(loadedHistory);

      // Load preferences
      try {
        const storedPreferences = localStorage.getItem('userPreferences');
        if (storedPreferences) {
          setPreferences(JSON.parse(storedPreferences));
        }
      } catch (error) {
        console.error("Failed to load preferences from localStorage", error);
      }
    };
    loadData();
  }, []);

  const updatePreferences = useCallback((newPreferences: UserPreferences) => {
    setPreferences(newPreferences);
    try {
      localStorage.setItem('userPreferences', JSON.stringify(newPreferences));
    } catch (error) {
      console.error("Failed to save preferences to localStorage", error);
    }
  }, []);

  const exportFlow = (flow: Flow) => {
    FlowRepository.exportFlow(flow);
  };

  const addFlow = (name: string) => {
    const firstStepId = uuidv4();
    const newFlowId = uuidv4();
    const newFlow: Flow = {
      type: 'flow',
      id: newFlowId,
      name,
      steps: [
        {
          id: firstStepId,
          type: 'task',
          title: 'New Task',
          points: [],
          alternativeTargetId: null,
          index: 1,
          original_visual: null,
          user_visual: null
        }
      ],
      createdAt: Date.now(),
      source: 'local'
    };
    
    // Optimistic Update
    setFlows(prev => [newFlow, ...prev]);
    // Persist
    FlowRepository.saveFlow(newFlow);
    
    return newFlowId;
  };

  const importFlow = (sourceFlow: Flow): string => {
    const newFlowId = uuidv4();
    
    // Create a map to track old ID -> new ID mapping for steps
    const stepIdMap = new Map<string, string>();
    
    // Filter out BEGIN/END steps for import logic
    const visibleSourceSteps = sourceFlow.steps.filter(s => s.type !== 'begin' && s.type !== 'end');
    
    visibleSourceSteps.forEach(step => {
      stepIdMap.set(step.id, uuidv4());
    });

    // Clone steps with new IDs and updated references
    const newSteps: Step[] = visibleSourceSteps.map((step, index) => {
      const newStepId = stepIdMap.get(step.id)!;
      
      // Map alternativeTargetId if it exists
      let newAltTargetId = null;
      if (step.alternativeTargetId) {
        newAltTargetId = stepIdMap.get(step.alternativeTargetId) || null;
      }

      // Clone points with new IDs
      const newPoints = step.points.map(point => ({
        ...point,
        id: uuidv4()
      }));

      return {
        ...step,
        id: newStepId,
        points: newPoints,
        alternativeTargetId: newAltTargetId,
        index: index + 1, // Assign sequential index
        original_visual: step.original_visual || null,
        user_visual: step.user_visual || null
      };
    });

    const newFlow: Flow = {
      ...sourceFlow,
      type: 'flow',
      id: newFlowId,
      steps: newSteps,
      createdAt: Date.now(),
      source: 'local', // Mark as local copy
      originFlowId: sourceFlow.id, // Reference original
      // Keep other metadata like category, author, etc.
    };

    // Optimistic Update
    setFlows(prev => [newFlow, ...prev]);
    // Persist
    FlowRepository.saveFlow(newFlow);

    return newFlowId;
  };

  const updateFlow = (updatedFlow: Flow) => {
    // Optimistic Update
    setFlows(prev => prev.map(f => f.id === updatedFlow.id ? updatedFlow : f));
    // Persist
    FlowRepository.saveFlow(updatedFlow);
  };

  const deleteFlow = (id: string) => {
    // Optimistic Update
    setFlows(prev => prev.filter(f => f.id !== id));
    // Persist
    FlowRepository.deleteFlow(id);
  };

  const startTodo = (flowIdOrFlow: string | Flow): string | undefined => {
    let flow: Flow | undefined;
    if (typeof flowIdOrFlow === 'string') {
      flow = flows.find(f => f.id === flowIdOrFlow);
    } else {
      flow = flowIdOrFlow;
    }

    if (!flow || flow.steps.length === 0) return;

    const initialStep = flow.steps[0];
    const newTodo: Todo = {
      type: 'todo',
      id: uuidv4(),
      flowId: flow.id,
      flowName: flow.name,
      steps: JSON.parse(JSON.stringify(flow.steps)), // Deep copy
      currentStepId: initialStep.id,
      history: [],
      stepStates: {},
      isCompleted: false,
      createdAt: Date.now(),
      decisionLog: []
    };
    
    // Optimistic Update
    setTodos(prev => [newTodo, ...prev]);
    // Persist
    TodoRepository.saveTodo(newTodo);

    // Analytics
    const event = AnalyticsService.createEvent('FLOW_START', flow, {
      userLanguage: navigator.language
    });
    AnalyticsService.logEvent(event);
    
    return newTodo.id;
  };

  const updateTodo = (updatedTodo: Todo) => {
    // Optimistic Update
    setTodos(prev => prev.map(t => t.id === updatedTodo.id ? updatedTodo : t));
    // Persist
    TodoRepository.saveTodo(updatedTodo);
  };

  const deleteTodo = async (id: string) => {
    // Find the todo before removing it
    const todoToArchive = todos.find(t => t.id === id);
    
    // Optimistic Update
    setTodos(prev => prev.filter(t => t.id !== id));
    
    if (todoToArchive) {
        // Archive as abandoned
        await TodoRepository.archiveTodo(todoToArchive, undefined, 'abandoned');
        
        // Refresh history
        const newHistory = TodoRepository.getHistory();
        setHistory(newHistory);
    } else {
        // Fallback if not found in state (shouldn't happen often)
        await TodoRepository.deleteTodo(id);
    }
  };

  const archiveTodo = async (todo: Todo, accuracyScore?: number) => {
    // Optimistic Update: Remove from active todos list
    setTodos(prev => prev.filter(t => t.id !== todo.id));
    
    // Persist Archive logic (create history, delete todo)
    await TodoRepository.archiveTodo(todo, accuracyScore, 'completed');
    
    // Refresh history
    const newHistory = TodoRepository.getHistory();
    setHistory(newHistory);
  };

  const clearHistory = async () => {
      setHistory([]);
      await TodoRepository.clearHistory();
  };

  const openShareModal = (type: 'flow' | 'todo', id: string) => {
    setShareModal({ isOpen: true, type, id });
  };

  const closeShareModal = () => {
    setShareModal({ isOpen: false, type: null, id: null });
  };

  return (
    <AppContext.Provider value={{
      flows, todos, history,
      addFlow, importFlow, updateFlow, deleteFlow,
      startTodo, updateTodo, deleteTodo, archiveTodo, clearHistory, exportFlow,
      shareModal, openShareModal, closeShareModal,
      activeSubTabIndex, setActiveSubTabIndex,
      preferences, updatePreferences
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
