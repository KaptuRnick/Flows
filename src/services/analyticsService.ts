import { AnalyticsEvent, Flow } from '../types';

const QUEUE_KEY = 'analytics_queue';

export const AnalyticsService = {
  /**
   * Logs an analytics event to the local queue.
   */
  logEvent: (event: AnalyticsEvent) => {
    try {
      const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
      queue.push(event);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to log analytics event:', error);
    }
  },

  /**
   * Attempts to send queued events to the server.
   * Should be called on app start or when online.
   */
  flush: async () => {
    const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    if (queue.length === 0) return;

    try {
      // Mock sending to server
      console.log('[Analytics] Sending batch of', queue.length, 'events:', queue);
      
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Clear queue on success
      localStorage.setItem(QUEUE_KEY, '[]');
      console.log('[Analytics] Batch sent successfully.');
    } catch (error) {
      console.error('[Analytics] Failed to send batch, keeping in queue:', error);
    }
  },

  /**
   * Requests geolocation if available.
   */
  getGeoLocation: async (): Promise<{ lat: number, lng: number } | undefined> => {
    if (!navigator.geolocation) return undefined;

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          // User denied or error occurred
          // console.warn('Geolocation not available:', error.message);
          resolve(undefined);
        },
        { timeout: 5000 }
      );
    });
  },

  /**
   * Helper to create a standardized event object.
   */
  createEvent: (
    type: 'FLOW_START' | 'FLOW_COMPLETE',
    flow: Flow,
    context: {
      userLanguage: string,
      geolocation?: { lat: number, lng: number },
      durationMs?: number,
      decisions?: Record<string, 'yes' | 'no'>,
      accuracyScore?: number,
      userDecision?: 'accepted_update' | 'rejected_update' | 'fresh_start'
    }
  ): AnalyticsEvent => {
    return {
      eventId: crypto.randomUUID(),
      timestamp: Date.now(),
      type,
      flowId: flow.id,
      originFlowId: flow.originFlowId,
      flowVersion: flow.version,
      userLanguage: context.userLanguage,
      geolocation: context.geolocation,
      durationMs: context.durationMs,
      decisions: context.decisions,
      accuracyScore: context.accuracyScore,
      userDecision: context.userDecision
    };
  }
};
