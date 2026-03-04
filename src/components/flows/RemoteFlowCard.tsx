import React from 'react';
import { Flow } from '../../types';
import { Play, Download, Eye, Share2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface RemoteFlowCardProps {
  flow: Flow;
  onImport: () => void;
  onPreview: () => void;
  onShare?: () => void;
  actionType?: 'import' | 'start';
}

export const RemoteFlowCard: React.FC<RemoteFlowCardProps> = ({ 
  flow, 
  onImport, 
  onPreview, 
  onShare,
  actionType = 'import'
}) => {
  return (
    <div 
      onClick={onPreview}
      className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between gap-3 group hover:border-slate-300 transition-all w-full cursor-pointer"
    >
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-bold text-slate-900 truncate leading-tight">{flow.name}</h3>
        <div className="flex items-center gap-2 mt-0.5 h-5">
          <p className="text-[10px] text-slate-500 truncate">
            by {flow.author} • {Math.max(0, ...flow.steps.map(s => s.index || 0))} steps
          </p>
          <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase bg-slate-50 px-1.5 py-0.5 rounded-full border border-slate-100">
            <Play size={8} fill="currentColor" />
            <span>{Math.floor(Math.random() * 500) + 10} uses</span>
          </div>
          {flow.isOfficial && (
            <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full border border-blue-100 uppercase">
              Official
            </span>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-0.5 shrink-0">
        {onShare && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare();
            }}
            className="p-1.5 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
            title="Share Flow"
          >
            <Share2 size={16} />
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onImport();
          }}
          className={cn(
            "p-1.5 rounded-lg transition-colors",
            actionType === 'start' 
              ? "text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50"
              : "text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50"
          )}
          title={actionType === 'start' ? "Start Todo" : "Import Flow"}
        >
          {actionType === 'start' ? <Play size={16} fill="currentColor" /> : <Download size={16} />}
        </button>
      </div>
    </div>
  );
};
