export type StepType = 'task' | 'ask' | 'end' | 'begin';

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
  alternativeTargetId?: string | null; 
  areAnswersSwapped?: boolean;
  index?: number;
  
  // Visual Metadata (for original vs user usage)
  original_visual?: string | null; // URL of the original visual from DB
  user_visual?: string | null;     // URL of the visual currently in use by the user
}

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
  
  startConfig?: StartConfig;
  endConfig?: EndConfig;
  
  category?: FlowCategory;
  author?: string;
  authorId?: string; 
  isOfficial?: boolean; 
  source?: 'local' | 'community' | 'manual' | 'personal'; 
  originFlowId?: string; 
  version?: string; 
  brand?: string; 
  productLine?: string; 
  model?: string; 
  
  isShared?: boolean;
  communityStats?: {
    uses: number;
    likes: number; 
    avgDuration: number;
    avgAccuracy: number;
  };
}

export interface AnalyticsEvent {
  eventId: string;
  timestamp: number;
  type: 'FLOW_START' | 'FLOW_COMPLETE';
  flowId: string;
  originFlowId?: string;
  flowVersion?: string;
  userLanguage: string;
  geolocation?: { lat: number, lng: number };
  durationMs?: number;
  decisions?: Record<string, 'yes' | 'no'>;
  accuracyScore?: number;
  userDecision?: 'accepted_update' | 'rejected_update' | 'fresh_start';
}

export interface TodoStepState {
  stepId: string;
  isCompleted: boolean;
  pointsCompleted: Record<string, boolean>; 
  decision?: 'yes' | 'no'; 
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
  steps: Step[]; 
  currentStepId: string | null; 
  history: string[]; 
  stepStates: Record<string, TodoStepState>;
  isCompleted: boolean;
  createdAt: number;
  completedAt?: number;
  decisionLog?: Array<{ stepId: string, decision: 'yes' | 'no', timestamp: number }>;
}

export interface HistoryEntry {
  id: string;             
  flowId: string;         
  originFlowId?: string;  
  flowName: string;       
  startedAt: number;
  completedAt: number;
  accuracyScore?: number; 
  status: 'completed' | 'abandoned';
  pathTaken: string[];    
  decisions: Record<string, { yes: number, no: number }>; 
  modifications?: {
    addedPoints?: Array<{ stepId: string, text: string }>;
    modifiedStepTitles?: Array<{ stepId: string, oldTitle: string, newTitle: string }>;
    customNotes?: Array<{ stepId: string, text: string }>; 
  };
}

export type DefaultFlowView = 'personal' | 'community' | 'manuals';
export type DefaultTodoView = 'active' | 'history' | 'stats';

export interface UserPreferences {
  defaultFlowView: DefaultFlowView;
  defaultTodoView: DefaultTodoView;
}
