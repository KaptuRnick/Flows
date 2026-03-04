import React from 'react';
import { useApp } from '../../store';
import { HistoryEntry } from '../../services/storage';
import { Clock, CheckCircle2, RotateCcw, Trash2, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export const TodosHistory: React.FC = () => {
  const { history, clearHistory } = useApp();

  if (history.length === 0) {
    return (
      <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="text-slate-300" size={32} />
        </div>
        <h3 className="text-slate-900 font-bold text-lg">No history yet</h3>
        <p className="text-slate-500 text-sm mt-1">Completed tasks will appear here.</p>
      </div>
    );
  }

  const renderHistoryEntry = (entry: HistoryEntry) => {
    const durationMs = entry.completedAt - entry.startedAt;
    const durationMin = Math.round(durationMs / 60000);
    
    // Count total decisions
    const totalDecisions = Object.values(entry.decisions).reduce((acc, d) => acc + d.yes + d.no, 0);

    return (
      <div 
        key={entry.id}
        className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hover:border-slate-300 transition-all group relative overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {new Date(entry.completedAt).toLocaleDateString()}
              </span>
              <div className="w-1 h-1 rounded-full bg-slate-200" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {durationMin} min
              </span>
            </div>
            
            <h3 className="text-base font-bold text-slate-900 truncate pr-4">
              {entry.flowName}
            </h3>
            
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <div className="flex items-center gap-1 text-emerald-600 text-[10px] font-bold uppercase bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                <CheckCircle2 size={10} />
                <span>Completed</span>
              </div>
              
              {totalDecisions > 0 && (
                <div className="flex items-center gap-1 text-blue-600 text-[10px] font-bold uppercase bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                  <RotateCcw size={10} />
                  <span>{totalDecisions} decisions</span>
                </div>
              )}

              {entry.modifications && (
                (entry.modifications.addedPoints?.length || 0) + (entry.modifications.modifiedStepTitles?.length || 0) > 0 && (
                  <div className="flex items-center gap-1 text-amber-600 text-[10px] font-bold uppercase bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                    <span>Customized</span>
                  </div>
                )
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-center h-full">
            <ChevronRight className="text-slate-300 group-hover:text-slate-500 transition-colors" size={20} />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          {history.length} ENTRIES
        </h2>
        <button 
          onClick={() => {
            if (confirm('Clear all history?')) clearHistory();
          }}
          className="text-[10px] font-bold uppercase tracking-wider text-red-400 hover:text-red-600 transition-colors flex items-center gap-1"
        >
          <Trash2 size={12} />
          Clear All
        </button>
      </div>

      <div className="grid gap-4">
        {history.map(renderHistoryEntry)}
      </div>
    </div>
  );
};
