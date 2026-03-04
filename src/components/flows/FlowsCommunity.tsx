import React, { useState, useEffect } from 'react';
import { Flow, FlowCategory } from '../../types';
import { FirebaseService } from '../../services/firebaseService';
import { CategoryTile } from './CategoryTile';
import { RemoteFlowCard } from './RemoteFlowCard';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useApp } from '../../store';
import { FlowPreviewModal } from './FlowPreviewModal';
import { ShareModal } from '../share/ShareModal';

interface FlowsCommunityProps {
  onEditFlow: (id: string) => void;
  onViewChange?: (isSubView: boolean) => void;
}

export const FlowsCommunity: React.FC<FlowsCommunityProps> = ({ onEditFlow, onViewChange }) => {
  const [selectedCategory, setSelectedCategory] = useState<FlowCategory | null>(null);
  const [previewFlow, setPreviewFlow] = useState<Flow | null>(null);
  const [shareItem, setShareItem] = useState<Flow | null>(null);
  const [communityFlows, setCommunityFlows] = useState<Flow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { importFlow } = useApp();
  
  // Fetch from Firebase
  useEffect(() => {
    if (selectedCategory) {
      const fetchFlows = async () => {
        setIsLoading(true);
        try {
          const flows = await FirebaseService.getCommunityFlows(selectedCategory);
          setCommunityFlows(flows);
        } catch (error) {
          console.error("Failed to fetch community flows:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchFlows();
    }
  }, [selectedCategory]);

  const handleCategorySelect = (cat: FlowCategory | null) => {
    setSelectedCategory(cat);
    onViewChange?.(cat !== null);
  };

  const categories: FlowCategory[] = [
    'EMERGENCY', 'HOME', 'CLEANING', 'WORKSHOP', 
    'MAKER', 'TECH', 'CRAFTS', 'KITCHEN', 
    'FAMILY', 'OUTDOORS', 'HEALTH', 'ORGANIZATION'
  ];

  const handleImport = (flow: Flow) => {
    if (confirm(`Import "${flow.name}" to your flows?`)) {
      const newId = importFlow(flow);
      onEditFlow(newId);
    }
  };

  if (selectedCategory) {
    return (
      <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
        <ShareModal 
          isOpen={!!shareItem} 
          onClose={() => setShareItem(null)} 
          item={shareItem} 
        />

        <button 
          onClick={() => handleCategorySelect(null)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-medium mb-4"
        >
          <ArrowLeft size={18} />
          Back to Categories
        </button>
        
        <h2 className="text-xl font-bold text-slate-900 mb-6">{selectedCategory} Flows</h2>
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 size={32} className="animate-spin text-accent-primary" />
            <p className="text-text-secondary animate-pulse">Loading community flows...</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {communityFlows.map(flow => (
              <RemoteFlowCard 
                key={flow.id} 
                flow={flow} 
                onImport={() => handleImport(flow)}
                onPreview={() => setPreviewFlow(flow)}
                onShare={() => setShareItem(flow)}
              />
            ))}
            {communityFlows.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                No flows found in this category yet.
              </div>
            )}
          </div>
        )}

        {/* Preview Modal */}
        {previewFlow && (
          <FlowPreviewModal 
            flow={previewFlow} 
            onClose={() => setPreviewFlow(null)} 
            onImport={() => handleImport(previewFlow)} 
          />
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-[4vw] animate-in fade-in duration-300 w-full">
      {categories.map(cat => (
        <CategoryTile 
          key={cat} 
          category={cat} 
          onClick={() => handleCategorySelect(cat)} 
        />
      ))}
    </div>
  );
};
