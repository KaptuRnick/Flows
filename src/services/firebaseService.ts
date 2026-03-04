import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  limit,
  serverTimestamp,
  updateDoc,
  increment,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { Flow, HistoryEntry, FlowCategory } from '../types';

// Collections
const COMMUNITY_COLLECTION = 'community_flows';
const BUSINESS_COLLECTION = 'business_tenants';
const SHARED_TODOS_COLLECTION = 'shared_todos';
const ANALYTICS_COLLECTION = 'analytics_events';

export const FirebaseService = {
  // --- FLOWS (COMMUNITY & PERSONAL) ---

  /**
   * Publish a flow to the global community database
   */
  publishToCommunity: async (flow: Flow, userId: string): Promise<string> => {
    const flowId = flow.id || doc(collection(db, COMMUNITY_COLLECTION)).id;
    const flowRef = doc(db, COMMUNITY_COLLECTION, flowId);
    
    // Prepare data for Firestore (removes potential undefined fields)
    const flowData = {
      ...flow,
      id: flowId,
      authorId: userId,
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isShared: true,
      source: 'community',
      communityStats: {
        uses: 0,
        likes: 0,
        avgDuration: 0,
        avgAccuracy: 0
      }
    };

    await setDoc(flowRef, flowData);
    return flowId;
  },

  /**
   * Fetch a flow and return it as a structured Flow object (JSON-ready)
   */
  getFlowFromDb: async (flowId: string, type: 'community' | 'manual' = 'community', companyId?: string): Promise<Flow | null> => {
    let flowRef;
    if (type === 'manual' && companyId) {
      flowRef = doc(db, BUSINESS_COLLECTION, companyId, 'manuals', flowId);
    } else {
      flowRef = doc(db, COMMUNITY_COLLECTION, flowId);
    }

    const snap = await getDoc(flowRef);
    if (!snap.exists()) return null;
    
    const data = snap.data();
    // Convert Firestore Timestamp to number if needed
    return {
      ...data,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : data.createdAt,
    } as Flow;
  },

  /**
   * Get list of community flows with basic metadata (for discovery view)
   */
  getCommunityFlows: async (category?: FlowCategory): Promise<Flow[]> => {
    const flowsRef = collection(db, COMMUNITY_COLLECTION);
    let q = query(flowsRef, orderBy('publishedAt', 'desc'), limit(50));
    
    if (category) {
      q = query(flowsRef, where('category', '==', category), orderBy('publishedAt', 'desc'), limit(50));
    }
    
    const snap = await getDocs(q);
    return snap.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : data.createdAt,
      } as Flow;
    });
  },

  // --- BUSINESS / MANUALS ---

  /**
   * Register a new business manual for a specific tenant
   */
  publishBusinessManual: async (flow: Flow, companyId: string): Promise<void> => {
    const manualRef = doc(db, BUSINESS_COLLECTION, companyId, 'manuals', flow.id);
    
    const flowData = {
      ...flow,
      isOfficial: true,
      brand: companyId,
      source: 'manual',
      publishedAt: serverTimestamp(),
      businessMetadata: {
        productModel: flow.model || 'N/A',
        internalId: flow.id,
        isArchived: false
      }
    };
    
    await setDoc(manualRef, flowData);
  },

  // --- ANALYTICS ---

  /**
   * Logs execution history and updates stats for business/community flows
   */
  logExecution: async (historyEntry: HistoryEntry, companyId?: string): Promise<void> => {
    // 1. Log anonymous event for aggregate statistics
    const eventRef = doc(collection(db, ANALYTICS_COLLECTION));
    await setDoc(eventRef, {
      ...historyEntry,
      loggedAt: serverTimestamp(),
      companyId: companyId || 'community'
    });

    // 2. Update stats on the source flow document
    if (historyEntry.originFlowId) {
      const flowRef = companyId 
        ? doc(db, BUSINESS_COLLECTION, companyId, 'manuals', historyEntry.originFlowId)
        : doc(db, COMMUNITY_COLLECTION, historyEntry.originFlowId);
        
      try {
        await updateDoc(flowRef, {
          'communityStats.uses': increment(1),
          'communityStats.avgAccuracy': increment(historyEntry.accuracyScore || 0)
          // Note: Real average requires keeping track of count separately (done via 'uses' increment)
        });
      } catch (e) {
        console.warn("Failed to update stats - flow might not exist in remote DB", e);
      }
    }
  },

  // --- CONVERSION & DOWNLOAD ---

  /**
   * Converts a DB record to a downloadable .flow JSON file
   */
  generateLocalJson: (flow: Flow): string => {
    const exportData = {
      ...flow,
      source: 'local', // Mark as local for the user's device
      exportedAt: Date.now()
    };
    return JSON.stringify(exportData, null, 2);
  }
};
