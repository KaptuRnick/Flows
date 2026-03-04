import React from 'react';
import { Flow, Step } from '../../types';
import { X, ArrowRight, CheckCircle2, HelpCircle, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FlowPreviewModalProps {
  flow: Flow | null;
  onClose: () => void;
  onImport: () => void;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
}

export const FlowPreviewModal: React.FC<FlowPreviewModalProps> = ({ 
  flow, 
  onClose, 
  onImport,
  actionLabel = "Import Flow",
  actionIcon = <ArrowRight size={16} />
}) => {
  if (!flow) return null;

  // Filter out BEGIN and END steps for cleaner preview
  const previewSteps = flow.steps.filter(s => s.type !== 'begin' && s.type !== 'end');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{flow.name}</h3>
            <p className="text-xs text-slate-500">
              {Math.max(0, ...flow.steps.map(s => s.index || 0))} steps • by {flow.author || 'Unknown'} • {Math.floor(Math.random() * 500) + 10} uses
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content - List View */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {previewSteps.map((step, index) => (
            <div 
              key={step.id}
              className={cn(
                "bg-white p-3 rounded-xl border shadow-sm flex gap-3",
                step.type === 'ask' ? "border-amber-200 bg-amber-50/30" : "border-slate-200"
              )}
            >
              <div className={cn(
                "mt-0.5 min-w-[24px] h-6 rounded-full flex items-center justify-center text-xs font-bold",
                step.type === 'ask' ? "bg-amber-100 text-amber-600" : "bg-slate-100 text-slate-600"
              )}>
                {index + 1}
              </div>
              
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-medium text-slate-900 leading-snug">
                    {step.title || <span className="text-slate-400 italic">Untitled Step</span>}
                  </h4>
                  {step.type === 'ask' && <HelpCircle size={14} className="text-amber-500 shrink-0 mt-0.5" />}
                </div>

                {/* Points */}
                {step.points.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {step.points.map(point => (
                      <li key={point.id} className="flex items-start gap-2 text-xs text-slate-600">
                        <div className="w-1 h-1 rounded-full bg-slate-300 mt-1.5 shrink-0" />
                        <span>{point.text}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Logic Preview (Simplified) */}
                {step.type === 'ask' && (
                  <div className="mt-2 flex gap-2 text-[10px] font-bold uppercase">
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-md border border-green-200">
                      Yes → Next
                    </span>
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-md border border-red-200">
                      No → {step.alternativeTargetId ? 'Jump' : 'Next'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {previewSteps.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">
              This flow has no steps to preview.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-white flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
          >
            Close
          </button>
          <button 
            onClick={() => {
              onImport();
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg shadow-sm shadow-emerald-200 transition-all active:scale-95 flex items-center gap-2"
          >
            {actionLabel} {actionIcon}
          </button>
        </div>

      </div>
    </div>
  );
};
