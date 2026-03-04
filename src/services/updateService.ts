import { Flow } from '../types';

export const UpdateService = {
  /**
   * Checks if a newer version of the flow is available.
   * Mocks a remote API call.
   * Returns the NEW flow object if update exists, null otherwise.
   */
  checkForUpdate: async (flow: Flow): Promise<Flow | null> => {
    // Only check for flows that have an origin (Community/Manuals)
    if (!flow.originFlowId) return null;

    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 600));

    // Mock logic:
    // For demo purposes, let's say there is a 30% chance an update is available.
    // In a real app, we would compare flow.version with the server version.
    const shouldUpdate = Math.random() > 0.7; 

    if (shouldUpdate) {
      console.log(`[UpdateService] Update found for flow ${flow.id} (origin: ${flow.originFlowId})`);
      
      // Return a mocked "new version" of the flow
      // We simulate an update by adding a new step at the end (before END if possible)
      const newSteps = [...flow.steps];
      const endStepIndex = newSteps.findIndex(s => s.type === 'end');
      
      const newStep = {
        id: `update-step-${Date.now()}`,
        type: 'task' as const,
        title: 'New Official Step (v1.1)',
        points: [
          { id: `p-new-${Date.now()}`, text: 'This point was added in the latest official update.' }
        ],
        alternativeTargetId: null
      };

      if (endStepIndex !== -1) {
        newSteps.splice(endStepIndex, 0, newStep);
      } else {
        newSteps.push(newStep);
      }

      return {
        ...flow,
        version: '1.1.0', // Bump version
        steps: newSteps
      };
    }

    return null;
  }
};
