import React, { useState } from 'react';
import { Flow } from '../../types';
import { getManualFlows } from '../../services/flowLoader';
import { RemoteFlowCard } from './RemoteFlowCard';
import { Search, Play } from 'lucide-react';
import { useApp } from '../../store';
import { FlowPreviewModal } from './FlowPreviewModal';
import { ShareModal } from '../share/ShareModal';

interface FlowsManualsProps {
  onEditFlow: (id: string) => void;
  onStartTodo: (todoId: string) => void;
}

export const FlowsManuals: React.FC<FlowsManualsProps> = ({ onEditFlow, onStartTodo }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [previewFlow, setPreviewFlow] = useState<Flow | null>(null);
  const [shareItem, setShareItem] = useState<Flow | null>(null);
  const { startTodo } = useApp();
  
  const manuals = getManualFlows();

  const filteredManuals = manuals.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.model?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStart = (flow: Flow) => {
    const todoId = startTodo(flow);
    if (todoId) {
      onStartTodo(todoId);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <ShareModal 
        isOpen={!!shareItem} 
        onClose={() => setShareItem(null)} 
        item={shareItem} 
      />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text" 
          placeholder="Search brand, model, or manual..." 
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid gap-4">
        {filteredManuals.map(manual => (
          <RemoteFlowCard 
            key={manual.id} 
            flow={manual} 
            onImport={() => handleStart(manual)}
            onPreview={() => setPreviewFlow(manual)}
            onShare={() => setShareItem(manual)}
            actionType="start"
          />
        ))}
        {filteredManuals.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            No manuals found matching "{searchTerm}".
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewFlow && (
        <FlowPreviewModal 
          flow={previewFlow} 
          onClose={() => setPreviewFlow(null)} 
          onImport={() => handleStart(previewFlow)} 
          actionLabel="Start Flow"
          actionIcon={<Play size={16} fill="currentColor" />}
        />
      )}
    </div>
  );
};
