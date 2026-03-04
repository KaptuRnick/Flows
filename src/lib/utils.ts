import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Step } from '../types';
import { styleRegistry } from './styleRegistry';

/**
 * Style Override Engine (s)
 * 
 * This function allows for centralized styling without mass refactoring.
 * 1. It takes a `styleKey` from the registry.
 * 2. It takes `hardcodedClasses` (the ones already in the file).
 * 3. It merges them, with the registry classes taking precedence.
 * 
 * @param key The key from styleRegistry (e.g., "card:primary")
 * @param inputs Hardcoded Tailwind classes
 */
export function s(key: string, ...inputs: ClassValue[]) {
  const registryClasses = styleRegistry[key] || '';
  // We put registryClasses LAST so they override the hardcoded ones in twMerge
  return twMerge(clsx(inputs), registryClasses);
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type FlowErrorType = 'empty' | 'orphaned' | 'none';

export function getFlowError(steps: Step[]): { type: FlowErrorType, count: number } {
    // Check 1: No functional steps (only BEGIN/END)
    const functionalSteps = steps.filter(s => s.type !== 'begin' && s.type !== 'end');
    if (functionalSteps.length === 0) {
        return { type: 'empty', count: 0 };
    }

    // Check 2: Unreachable steps
    const reachable = new Set<string>();
    
    // Find BEGIN step to start traversal, fallback to first step if no BEGIN
    const beginStep = steps.find(s => s.type === 'begin');
    const startStep = beginStep || steps[0];
    
    if (!startStep) return { type: 'empty', count: 0 };

    const queue = [startStep.id];
    reachable.add(startStep.id);
    
    const stepMap = new Map<string, { step: Step, index: number }>();
    steps.forEach((s, i) => stepMap.set(s.id, { step: s, index: i }));

    while (queue.length > 0) {
        const currentId = queue.shift()!;
        const current = stepMap.get(currentId);
        if (!current) continue;
        
        const { step, index } = current;
        const nextStep = steps[index + 1];

        // Logic must match renderLines
        // For TASK: Hide default if alternative is present
        // For ASK: Always show default (YES)
        const showDefault = nextStep && (step.type === 'ask' || !step.alternativeTargetId);
        
        if (showDefault && nextStep) {
            if (!reachable.has(nextStep.id)) {
                reachable.add(nextStep.id);
                queue.push(nextStep.id);
            }
        }

        if (step.alternativeTargetId) {
            if (!reachable.has(step.alternativeTargetId)) {
                reachable.add(step.alternativeTargetId);
                queue.push(step.alternativeTargetId);
            }
        }
    }
    
    // Unreachable count = total steps - reachable steps
    // Only count functional steps as potentially orphaned
    const functionalReachable = Array.from(reachable).filter(id => {
        const s = steps.find(step => step.id === id);
        return s && s.type !== 'begin' && s.type !== 'end';
    });
    
    const unreachableCount = functionalSteps.length - functionalReachable.length;
    
    if (unreachableCount > 0) {
        return { type: 'orphaned', count: unreachableCount };
    }
    
    return { type: 'none', count: 0 };
}
