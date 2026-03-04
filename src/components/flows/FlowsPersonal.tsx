import React, { useState } from 'react';
import { useApp } from '../../store';
import { Plus, Play, Trash2, Edit, ArrowRight, CheckCircle2, Circle, AlertTriangle, Share2, FileCode, Download } from 'lucide-react';
import { cn, getFlowError, s } from '../../lib/utils';
import { UpdateService } from '../../services/updateService';
import { FlowUpdateModal } from './FlowUpdateModal';
import { ShareModal } from '../share/ShareModal';
import { Flow } from '../../types';

interface FlowsPersonalProps {
  onEditFlow: (flowId: string) => void;
  onStartTodo: (todoId: string) => void;
}

export const FlowsPersonal: React.FC<FlowsPersonalProps> = ({ onEditFlow, onStartTodo }) => {
  const { flows, updateFlow, startTodo, exportFlow } = useApp();
  const [updateModal, setUpdateModal] = useState<{ isOpen: boolean, currentFlow: Flow | null, newFlow: Flow | null }>({
    isOpen: false,
    currentFlow: null,
    newFlow: null
  });
  const [shareItem, setShareItem] = useState<Flow | null>(null);

  const handleInteraction = async (flowId: string, action: 'start' | 'edit') => {
    const flow = flows.find(f => f.id === flowId);
    if (!flow) return;

    // Check for updates first
    const newFlow = await UpdateService.checkForUpdate(flow);
    
    if (newFlow) {
      setUpdateModal({
        isOpen: true,
        currentFlow: flow,
        newFlow: newFlow
      });
      setPendingAction({ type: action, flowId });
      return;
    }

    // No update, proceed immediately
    executeAction(flowId, action);
  };

  const [pendingAction, setPendingAction] = useState<{ type: 'start' | 'edit', flowId: string } | null>(null);

  const executeAction = (flowId: string, action: 'start' | 'edit') => {
    if (action === 'start') {
      const todoId = startTodo(flowId);
      if (todoId) onStartTodo(todoId);
    } else {
      onEditFlow(flowId);
    }
  };

  const handleAcceptUpdate = () => {
    if (updateModal.newFlow && updateModal.currentFlow) {
      const updated = {
        ...updateModal.newFlow,
        id: updateModal.currentFlow.id,
        source: updateModal.currentFlow.source,
        originFlowId: updateModal.currentFlow.originFlowId
      };
      updateFlow(updated);
    }
    closeModalAndProceed();
  };

  const handleRejectUpdate = () => {
    closeModalAndProceed();
  };

  const closeModalAndProceed = () => {
    setUpdateModal({ isOpen: false, currentFlow: null, newFlow: null });
    if (pendingAction) {
      executeAction(pendingAction.flowId, pendingAction.type);
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <FlowUpdateModal 
        isOpen={updateModal.isOpen}
        currentFlow={updateModal.currentFlow!}
        newFlow={updateModal.newFlow!}
        onAccept={handleAcceptUpdate}
        onReject={handleRejectUpdate}
      />
      
      <ShareModal 
        isOpen={!!shareItem} 
        onClose={() => setShareItem(null)} 
        item={shareItem} 
      />

      <div className="grid gap-4">
        {flows.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p>No flows yet. Create one to get started.</p>
          </div>
        )}
        
        {flows.map(flow => {
          const error = getFlowError(flow.steps);
          const hasError = error.type !== 'none';
          const fileName = `${flow.id}.flow`;
          
          return (
          <div 
            key={flow.id} 
            onClick={() => handleInteraction(flow.id, 'edit')}
            className={s("flow:card", "bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between gap-3 group transition-all cursor-pointer w-full")}
          >
            <div className="flex-1 min-w-0">
              <h3 className={s("flow:title", "text-sm font-bold text-slate-900 truncate leading-tight")}>{flow.name}</h3>
              <div className="flex items-center gap-2 mt-0.5 h-5">
                <p className="text-[10px] text-slate-500 truncate">
                  {Math.max(0, ...flow.steps.map(s => s.index || 0))} steps
                </p>
                {hasError && (
                  <div className="flex items-center gap-1 text-red-500 text-[9px] font-bold uppercase bg-red-50 px-1.5 py-0.5 rounded-full">
                    <AlertTriangle size={8} />
                    {error.type === 'empty' ? '0 steps' : `${error.count} orphaned`}
                  </div>
                )}
                {flow.originFlowId && (
                   <div className="flex items-center gap-1 text-indigo-500 text-[9px] font-bold uppercase bg-indigo-50 px-1.5 py-0.5 rounded-full">
                     <Share2 size={8} />
                     Linked
                   </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShareItem(flow);
                }}
                className="p-1.5 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                title="Share Flow"
              >
                <Share2 size={16} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (!hasError) handleInteraction(flow.id, 'start');
                }}
                disabled={hasError}
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  hasError 
                    ? "text-slate-300 cursor-not-allowed" 
                    : "text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50"
                )}
                title={hasError ? "Fix errors to start" : "Start Flow"}
              >
                <Play size={16} fill="currentColor" />
              </button>
            </div>
          </div>
        )})}
      </div>
    </div>
  );
};
