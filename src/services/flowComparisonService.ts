import { Flow } from '../types';

/**
 * Calculates the structural accuracy score between two flows using the Element Count Method.
 * Formula: Accuracy = 1 - (|OriginalElements - UserElements| / OriginalElements)
 * Elements = Steps + Points
 */
export const calculateAccuracy = (original: Flow, current: Flow): number => {
  const countElements = (flow: Flow) => {
    let count = flow.steps.length;
    flow.steps.forEach(step => {
      count += step.points.length;
      // Future: Add media count here if implemented
    });
    return count;
  };

  const originalCount = countElements(original);
  const currentCount = countElements(current);

  if (originalCount === 0) return 0;

  const diff = Math.abs(originalCount - currentCount);
  const accuracy = 1 - (diff / originalCount);

  // Clamp between 0 and 1 to ensure valid percentage
  return Math.max(0, Math.min(1, accuracy));
};
