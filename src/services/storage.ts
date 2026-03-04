import { Flow, Todo } from '../types';
import { FileStorageService } from './fileStorageService';

// --- FLOW REPOSITORY (FILE-BASED) ---

export const FlowRepository = {
  /**
   * Get all flow IDs from the device's ROM
   */
  getFlowIds: async (): Promise<string[]> => {
    const files = await FileStorageService.listFlowFiles();
    // Return IDs by stripping the .flow extension
    return files.map(f => f.replace('.flow', ''));
  },

  /**
   * Save a flow as a .flow file to the device's ROM
   */
  saveFlow: async (flow: Flow): Promise<void> => {
    await FileStorageService.saveToFile(flow);
  },

  /**
   * Get a single flow by ID from its .flow file
   */
  getFlow: async (id: string): Promise<Flow | null> => {
    const fileName = FileStorageService.getFileName(id);
    return await FileStorageService.readFromFile(fileName);
  },

  /**
   * Get all flows from all .flow files in ROM
   */
  getAllFlows: async (): Promise<Flow[]> => {
    const files = await FileStorageService.listFlowFiles();
    const flows: Flow[] = [];
    for (const fileName of files) {
      const flow = await FileStorageService.readFromFile(fileName);
      if (flow) flows.push(flow);
    }
    return flows.sort((a, b) => b.createdAt - a.createdAt);
  },

  /**
   * Delete a .flow file from the device's ROM
   */
  deleteFlow: async (id: string): Promise<void> => {
    const fileName = FileStorageService.getFileName(id);
    await FileStorageService.deleteFile(fileName);
  },

  /**
   * Exports a flow as a .flow file (for sharing)
   */
  exportFlow: (flow: Flow) => {
    FileStorageService.exportAsDownload(flow);
  }
};

// --- TODO REPOSITORY (SESSION-BASED) ---
// Keep session data in localStorage for now, as it's transient execution state.
// In a real app, this could also be file-based if we want to resume after crash.

const STORAGE_PREFIX_TODO = 'todo_';
const INDEX_KEY_TODOS = 'flowmaster_index_todos';
const HISTORY_KEY = 'flowmaster_history';

export interface HistoryEntry {
  id: string;             // ID of the Todo execution
  flowId: string;         // ID of the source Flow
  originFlowId?: string;  // ID of the original flow in global DB
  flowName: string;       // Snapshot of flow name
  startedAt: number;
  completedAt: number;
  accuracyScore?: number; // 0-1
  status: 'completed' | 'abandoned';
  
  // Execution Logic
  pathTaken: string[];    // List of visited step IDs in order
  decisions: Record<string, { yes: number, no: number }>; // Count of decisions made
  
  // Deltas (User modifications during execution)
  modifications?: {
    addedPoints?: Array<{ stepId: string, text: string }>;
    modifiedStepTitles?: Array<{ stepId: string, oldTitle: string, newTitle: string }>;
    customNotes?: Array<{ stepId: string, text: string }>; // Future proofing
  };
}

export const TodoRepository = {
  // Get all todo IDs
  getTodoIds: (): string[] => {
    const stored = localStorage.getItem(INDEX_KEY_TODOS);
    return stored ? JSON.parse(stored) : [];
  },

  // Save a todo (create or update)
  saveTodo: async (todo: Todo): Promise<void> => {
    // 1. Save the todo content
    localStorage.setItem(`${STORAGE_PREFIX_TODO}${todo.id}`, JSON.stringify(todo));
    
    // 2. Update the index if it's new
    const ids = TodoRepository.getTodoIds();
    if (!ids.includes(todo.id)) {
      const newIds = [todo.id, ...ids];
      localStorage.setItem(INDEX_KEY_TODOS, JSON.stringify(newIds));
    }
  },

  // Get a single todo by ID
  getTodo: async (id: string): Promise<Todo | null> => {
    const stored = localStorage.getItem(`${STORAGE_PREFIX_TODO}${id}`);
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error(`Failed to parse todo ${id}`, e);
      return null;
    }
  },

  // Get all active todos
  getAllTodos: async (): Promise<Todo[]> => {
    const ids = TodoRepository.getTodoIds();
    const todos: Todo[] = [];
    for (const id of ids) {
      const todo = await TodoRepository.getTodo(id);
      if (todo) todos.push(todo);
    }
    // Sort by creation date descending
    return todos.sort((a, b) => b.createdAt - a.createdAt);
  },

  // Delete a todo
  deleteTodo: async (id: string): Promise<void> => {
    localStorage.removeItem(`${STORAGE_PREFIX_TODO}${id}`);
    const ids = TodoRepository.getTodoIds().filter(i => i !== id);
    localStorage.setItem(INDEX_KEY_TODOS, JSON.stringify(ids));
  },

  // Archive a completed todo
  archiveTodo: async (todo: Todo, accuracyScore?: number, status: 'completed' | 'abandoned' = 'completed'): Promise<void> => {
    // 1. Create History Entry
    const historyEntry: HistoryEntry = {
      id: todo.id,
      flowId: todo.flowId,
      flowName: todo.flowName,
      startedAt: todo.createdAt,
      completedAt: todo.completedAt || Date.now(),
      accuracyScore: accuracyScore,
      status: status,
      pathTaken: todo.history,
      decisions: {}, // Will be populated below
      modifications: {
        addedPoints: [] // Will be populated below
      }
    };

    // 2. Extract Decisions (Loop counts)
    // Use decisionLog if available, otherwise fallback to stepStates (which is incomplete for loops)
    if (todo.decisionLog && todo.decisionLog.length > 0) {
        todo.decisionLog.forEach(log => {
            if (!historyEntry.decisions[log.stepId]) {
                historyEntry.decisions[log.stepId] = { yes: 0, no: 0 };
            }
            if (log.decision === 'yes') historyEntry.decisions[log.stepId].yes++;
            else historyEntry.decisions[log.stepId].no++;
        });
    } else {
        // Fallback for old todos without decisionLog
        Object.values(todo.stepStates).forEach(state => {
            if (state.decision) {
                if (!historyEntry.decisions[state.stepId]) {
                    historyEntry.decisions[state.stepId] = { yes: 0, no: 0 };
                }
                if (state.decision === 'yes') historyEntry.decisions[state.stepId].yes++;
                else historyEntry.decisions[state.stepId].no++;
            }
        });
    }

    // 3. Extract Modifications (Added points)
    // We need to compare todo.steps with the original flow steps.
    // Since we don't have the original flow here easily without fetching it,
    // we can rely on the fact that added points might have a specific flag or ID pattern,
    // OR we can just save what's currently in the todo as "the state".
    // But the requirement is "difference".
    // For now, let's save ALL points of modified steps or just assume no modifications for this MVP step.
    // To implement this fully, we'd need to fetch the original Flow.
    
    const originalFlow = await FlowRepository.getFlow(todo.flowId);
    if (originalFlow) {
        todo.steps.forEach(todoStep => {
            const originalStep = originalFlow.steps.find(s => s.id === todoStep.id);
            if (originalStep) {
                // Check for modified title
                if (todoStep.title !== originalStep.title) {
                    if (!historyEntry.modifications?.modifiedStepTitles) {
                        if (!historyEntry.modifications) historyEntry.modifications = {};
                        historyEntry.modifications.modifiedStepTitles = [];
                    }
                    historyEntry.modifications.modifiedStepTitles?.push({
                        stepId: todoStep.id,
                        oldTitle: originalStep.title,
                        newTitle: todoStep.title
                    });
                }

                // Check for added points
                const originalPointIds = new Set(originalStep.points.map(p => p.id));
                todoStep.points.forEach(p => {
                    if (!originalPointIds.has(p.id)) {
                        if (!historyEntry.modifications?.addedPoints) {
                            if (!historyEntry.modifications) historyEntry.modifications = {};
                            historyEntry.modifications.addedPoints = [];
                        }
                        historyEntry.modifications.addedPoints?.push({
                            stepId: todoStep.id,
                            text: p.text
                        });
                    }
                });
            }
        });
    }

    // 4. Save to History
    const history = TodoRepository.getHistory();
    history.unshift(historyEntry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

    // 5. Delete the full Todo
    await TodoRepository.deleteTodo(todo.id);
  },

  // Get full history
  getHistory: (): HistoryEntry[] => {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  },
  
  // Clear history
  clearHistory: async (): Promise<void> => {
      localStorage.removeItem(HISTORY_KEY);
  }
};
