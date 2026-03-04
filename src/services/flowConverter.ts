import { Flow, Step, StepType, StartConfig, EndConfig } from '../types';
import { v4 as uuidv4 } from 'uuid';

// Define legacy types locally to handle migration
interface LegacyStep {
  id: string;
  type: 'task' | 'ask' | 'begin' | 'end';
  title: string;
  points: any[];
  alternativeTargetId?: string | null;
  areAnswersSwapped?: boolean;
}

interface LegacyFlow {
  type: 'flow';
  id: string;
  name: string;
  steps: LegacyStep[];
  createdAt: number;
  [key: string]: any; // Allow other props
}

export const FlowConverter = {
  migrateFlow: (flowData: any): Flow => {
    // Check if migration is needed
    // If steps contain 'begin' or 'end' types, or if steps lack 'index'
    const needsMigration = flowData.steps.some((s: any) => 
      s.type === 'begin' || s.type === 'end' || typeof s.index !== 'number'
    );

    if (!needsMigration) {
      return flowData as Flow;
    }

    console.log(`Migrating flow: ${flowData.name} (${flowData.id})`);

    const legacySteps = flowData.steps as LegacyStep[];
    
    // Extract Start Config
    const beginStep = legacySteps.find(s => s.type === 'begin');
    const startConfig: StartConfig | undefined = beginStep ? {
      title: beginStep.title !== 'BEGIN' ? beginStep.title : undefined,
      points: beginStep.points.length > 0 ? beginStep.points : undefined
    } : undefined;

    // Extract End Config
    const endStep = legacySteps.find(s => s.type === 'end');
    const endConfig: EndConfig | undefined = endStep ? {
      title: endStep.title !== 'END' ? endStep.title : undefined
    } : undefined;

    // Filter and Map Steps
    let currentIndex = 1;
    const newSteps: Step[] = legacySteps
      .filter(s => s.type === 'task' || s.type === 'ask')
      .map(s => {
        const step: Step = {
          id: s.id,
          index: currentIndex++,
          type: s.type as StepType, // Safe cast after filter
          title: s.title,
          points: s.points,
          alternativeTargetId: s.alternativeTargetId,
          areAnswersSwapped: s.areAnswersSwapped
        };
        return step;
      });

    // Construct new Flow
    const newFlow: Flow = {
      ...flowData,
      steps: newSteps,
      startConfig,
      endConfig
    };

    return newFlow;
  },

  // Helper to ensure all flows in storage are migrated
  migrateAll: (flows: any[]): Flow[] => {
    return flows.map(f => FlowConverter.migrateFlow(f));
  }
};
