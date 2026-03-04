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
    
    // Prepare data for Firestore
    const flowData = {
      ...flow,
      id: flowId,
      authorId: userId,
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isShared: true,
      source: 'community' as const,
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
    return {
      ...data,
      id: snap.id,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : (data.createdAt || Date.now()),
    } as Flow;
  },

  /**
   * Get list of community flows with basic metadata (for discovery view)
   */
  getCommunityFlows: async (category?: FlowCategory): Promise<Flow[]> => {
    const flowsRef = collection(db, COMMUNITY_COLLECTION);
    let q = category 
      ? query(flowsRef, where('category', '==', category), orderBy('publishedAt', 'desc'), limit(50))
      : query(flowsRef, orderBy('publishedAt', 'desc'), limit(50));
    
    const snap = await getDocs(q);
    return snap.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : (data.createdAt || Date.now()),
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
      source: 'manual' as const,
      publishedAt: serverTimestamp()
    };
    
    await setDoc(manualRef, flowData);
  },

  // --- ANALYTICS ---

  /**
   * Logs execution history and updates stats for business/community flows
   */
  logExecution: async (historyEntry: HistoryEntry, companyId?: string): Promise<void> => {
    const eventRef = doc(collection(db, ANALYTICS_COLLECTION));
    await setDoc(eventRef, {
      ...historyEntry,
      loggedAt: serverTimestamp(),
      companyId: companyId || 'community'
    });

    if (historyEntry.originFlowId) {
      const flowRef = companyId 
        ? doc(db, BUSINESS_COLLECTION, companyId, 'manuals', historyEntry.originFlowId)
        : doc(db, COMMUNITY_COLLECTION, historyEntry.originFlowId);
        
      try {
        await updateDoc(flowRef, {
          'communityStats.uses': increment(1),
          'communityStats.avgAccuracy': increment(historyEntry.accuracyScore || 0)
        });
      } catch (e) {
        console.warn("Failed to update stats - flow might not exist in remote DB", e);
      }
    }
  }
};
