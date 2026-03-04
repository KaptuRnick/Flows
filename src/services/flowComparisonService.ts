import { Flow, Step, Point, HistoryEntry } from '../types';

/**
 * Service to calculate accuracy and consistency between 
 * an original (base) flow and a user's modified version (todo execution).
 */
export const FlowComparisonService = {
  /**
   * Element Count Method Formula:
   * Accuracy = 1 - (|OriginalElements - UserElements| / OriginalElements)
   * Elements include: Steps, Points, and Media (Visuals).
   */
  calculateAccuracy: (original: Flow, userVersion: Flow | any): number => {
    // 1. Gather counts
    const originalCount = FlowComparisonService.countElements(original);
    const userCount = FlowComparisonService.countElements(userVersion);

    // 2. Count exact matches (structural identity)
    const matches = FlowComparisonService.countStructuralMatches(original, userVersion);
    
    // 3. Simple absolute difference is good, but let's be more precise
    // We look for missing OR extra elements relative to the original
    const diff = Math.abs(originalCount - userCount);
    
    // 4. Calculate score (0 to 1)
    if (originalCount === 0) return 1.0;
    const score = Math.max(0, 1 - (diff / originalCount));
    
    // 5. Penalize visual mismatches (original_visual vs user_visual)
    // If original has an image but user replaced it or doesn't have it, we reduce score slightly
    const visualScore = FlowComparisonService.calculateVisualConsistency(original, userVersion);
    
    return (score * 0.8) + (visualScore * 0.2);
  },

  /**
   * Helper to count all meaningful structural elements
   */
  countElements: (flow: Flow | any): number => {
    let count = flow.steps.length; // Each step is 1
    flow.steps.forEach((s: Step) => {
      count += s.points.length; // Each point is 1
      if (s.original_visual || s.user_visual) count += 1; // Visual is 1
    });
    return count;
  },

  /**
   * Compares step-by-step how many original elements were preserved
   */
  countStructuralMatches: (original: Flow, userVersion: Flow | any): number => {
    let matches = 0;
    const userStepMap = new Map(userVersion.steps.map((s: Step) => [s.id, s]));

    original.steps.forEach(origStep => {
      const userStep = userStepMap.get(origStep.id);
      if (userStep) {
        matches += 1; // Step exists
        
        // Count matching points
        const userPointIds = new Set(userStep.points.map((p: Point) => p.id));
        origStep.points.forEach(p => {
          if (userPointIds.has(p.id)) matches += 1;
        });
      }
    });

    return matches;
  },

  /**
   * Checks if user is using the original visual or has replaced it.
   * If user_visual is present and DIFFERENT from original_visual, it's a deviation.
   */
  calculateVisualConsistency: (original: Flow, userVersion: Flow | any): number => {
    let totalVisuals = 0;
    let matchingVisuals = 0;

    original.steps.forEach(origStep => {
      const userStep = userVersion.steps.find((s: Step) => s.id === origStep.id);
      
      if (origStep.original_visual) {
        totalVisuals++;
        // If user is using a different visual or none, it's a mismatch
        if (userStep && userStep.user_visual === origStep.original_visual) {
          matchingVisuals++;
        }
      }
    });

    if (totalVisuals === 0) return 1.0;
    return matchingVisuals / totalVisuals;
  }
};
