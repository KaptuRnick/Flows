export type StepType = 'task' | 'ask' | 'end' | 'begin';

export interface Point {
  id: string;
  text: string;
  isCompleted?: boolean;
}

export interface Step {
  id: string;
  type: StepType;
  title: string;
  points: Point[];
  // For Task: alternativeTargetId overrides the default N+1 path
  // For Ask: alternativeTargetId is the "NO" path. Default N+1 is the "YES" path.
  // If areAnswersSwapped is true, then alternativeTargetId is "YES" and default N+1 is "NO".
  alternativeTargetId?: string | null; 
  areAnswersSwapped?: boolean;
  
  // New fields for UI presentation and future visual features
  index?: number;
  original_visual?: string | null;
  user_visual?: string | null;
}

export type FlowCategory = 
  | 'EMERGENCY' 
  | 'HOME' 
  | 'CLEANING' 
  | 'WORKSHOP' 
  | 'MAKER' 
  | 'TECH' 
  | 'CRAFTS' 
  | 'KITCHEN' 
  | 'FAMILY' 
  | 'OUTDOORS' 
  | 'HEALTH' 
  | 'ORGANIZATION';

export interface StartConfig {
  title?: string;
  points?: Point[];
}

export interface EndConfig {
  title?: string;
}

export interface Flow {
  type: 'flow';
  id: string;
  name: string;
  steps: Step[];
  createdAt: number;
  
  // New config fields for BEGIN/END customization
  startConfig?: StartConfig;
  endConfig?: EndConfig;
  
  // Extended Metadata
  category?: FlowCategory;
  author?: string;
  authorId?: string; // ID of the creator/company
  isOfficial?: boolean; // true for Manuals
  source?: 'local' | 'community' | 'manual' | 'personal'; // default 'local'
  originFlowId?: string; // ID of the original flow in global DB
  version?: string; // e.g. "1.0.0"
  brand?: string; // only for Manuals
  productLine?: string; // e.g. "Washing Machines"
  model?: string; // e.g. "WW80..."
  
  // Community
  isShared?: boolean;
  communityStats?: {
    uses: number;
    likes: number; // Keeping for compatibility, though not used in UI
    avgDuration: number;
    avgAccuracy: number;
  };
}

export interface AnalyticsEvent {
  eventId: string;
  timestamp: number;
  type: 'FLOW_START' | 'FLOW_COMPLETE';
  
  // Flow Context
  flowId: string;
  originFlowId?: string;
  flowVersion?: string;
  
  // User Context
  userLanguage: string;
  geolocation?: { lat: number, lng: number };
  
  // Metrics (for COMPLETE)
  durationMs?: number;
  decisions?: Record<string, 'yes' | 'no'>;
  
  // Modifications & Updates
  accuracyScore?: number;
  userDecision?: 'accepted_update' | 'rejected_update' | 'fresh_start';
}

export interface TodoStepState {
  stepId: string;
  isCompleted: boolean;
  pointsCompleted: Record<string, boolean>; // pointId -> boolean
  decision?: 'yes' | 'no'; // For Ask steps
  previousStepId?: string | null;
}

export interface ShareModalState {
  isOpen: boolean;
  type: 'flow' | 'todo' | null;
  id: string | null;
}

export interface Todo {
  type: 'todo';
  id: string;
  flowId: string;
  flowName: string;
  steps: Step[]; // Snapshot of steps
  currentStepId: string | null; // null if completed
  history: string[]; // List of step IDs visited
  stepStates: Record<string, TodoStepState>;
  isCompleted: boolean;
  createdAt: number;
  completedAt?: number;
  decisionLog?: Array<{ stepId: string, decision: 'yes' | 'no', timestamp: number }>;
}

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
