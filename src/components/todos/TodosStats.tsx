import React, { useState } from 'react';
import { useApp } from '../../store';
import { HistoryEntry } from '../../services/storage';
import { BarChart3, TrendingUp, CheckCircle2, Clock, RotateCcw, Zap, Share2, Download, ChevronRight, X, PieChart, Users, Target } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export const TodosStats: React.FC = () => {
  const { history, todos, flows } = useApp();
  const [showAllUserFlows, setShowAllUserFlows] = useState(false);
  const [showAllCommunityFlows, setShowAllCommunityFlows] = useState(false);

  // --- KPI CALCULATIONS ---
  
  const totalCompleted = history.filter(h => h.status === 'completed').length;
  // Unfinished includes active todos AND abandoned ones in history
  const totalActive = todos.filter(t => !t.isCompleted).length;
  const totalAbandoned = history.filter(h => h.status === 'abandoned').length;
  const totalUnfinished = totalActive + totalAbandoned;
  
  // Decisions
  const totalDecisions = history.reduce((acc: number, entry: HistoryEntry) => {
    const decisions = Object.values(entry.decisions) as { yes: number, no: number }[];
    return acc + decisions.reduce((sum: number, d) => sum + d.yes + d.no, 0);
  }, 0);

  // Time
  const totalDurationMs = history.filter(h => h.status === 'completed').reduce((acc, entry) => acc + (entry.completedAt - entry.startedAt), 0);
  const totalDurationHours = (totalDurationMs / (1000 * 60 * 60)).toFixed(1);

  // Sources Breakdown
  const sourceStats = {
    created: flows.filter(f => f.source === 'local' || f.source === 'personal').length,
    community: flows.filter(f => f.source === 'community').length,
    manuals: flows.filter(f => f.source === 'manual').length
  };

  // --- USER FLOWS STATS (Local) ---
  const userFlowStats: Record<string, { name: string, count: number, totalDuration: number }> = {};
  history.filter(h => h.status === 'completed').forEach(entry => {
    if (!userFlowStats[entry.flowId]) {
      userFlowStats[entry.flowId] = { name: entry.flowName, count: 0, totalDuration: 0 };
    }
    userFlowStats[entry.flowId].count++;
    userFlowStats[entry.flowId].totalDuration += (entry.completedAt - entry.startedAt);
  });

  const userFlowsList = Object.values(userFlowStats)
    .map(stat => ({
      ...stat,
      avgDurationMin: Math.round(stat.totalDuration / stat.count / 60000)
    }))
    .sort((a, b) => b.count - a.count);

  // --- COMMUNITY FLOWS STATS ---
  // Flows shared by the user
  const sharedFlows = flows.filter(f => f.isShared);
  const communityFlowsList = sharedFlows.map(f => ({
    name: f.name,
    uses: f.communityStats?.uses || 0,
    avgDurationMin: f.communityStats?.avgDuration ? Math.round(f.communityStats.avgDuration / 60000) : 0,
    avgAccuracy: f.communityStats?.avgAccuracy || 0
  })).sort((a, b) => b.uses - a.uses);

  const totalSharedUses = communityFlowsList.reduce((acc, f) => acc + f.uses, 0);
  const avgSharedAccuracy = communityFlowsList.length > 0 
    ? Math.round(communityFlowsList.reduce((acc, f) => acc + f.avgAccuracy, 0) / communityFlowsList.length * 100) 
    : 0;


  const StatCard = ({ title, value, icon: Icon, colorClass, subValue, delay = 0 }: any) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-4 relative overflow-hidden"
    >
      <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center z-10 relative", colorClass)}>
        <Icon size={20} />
      </div>
      <div className="z-10 relative">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-slate-900">{value}</span>
          {subValue && <span className="text-[10px] font-bold text-slate-400 uppercase">{subValue}</span>}
        </div>
      </div>
      {/* Decorative background element */}
      <div className={cn("absolute -bottom-4 -right-4 w-24 h-24 rounded-full opacity-10", colorClass.split(' ')[0].replace('bg-', 'bg-slate-900/0 '))} />
    </motion.div>
  );

  const FlowListModal = ({ title, items, onClose, type }: { title: string, items: any[], onClose: () => void, type: 'user' | 'community' }) => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/50 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="bg-white w-full max-w-md rounded-3xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto p-2 space-y-1">
          {items.map((item, idx) => (
            <div key={idx} className="p-3 hover:bg-slate-50 rounded-xl flex items-center justify-between group transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 truncate text-sm">{item.name}</div>
                  <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide flex items-center gap-2">
                    <span className="flex items-center gap-1"><Clock size={10} /> {item.avgDurationMin}m avg</span>
                    {type === 'community' && (
                       <span className="flex items-center gap-1"><Target size={10} /> {Math.round(item.avgAccuracy * 100)}% acc</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg shrink-0">
                <span className="text-sm font-black text-slate-900">{type === 'user' ? item.count : item.uses}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{type === 'user' ? 'Runs' : 'Uses'}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );

  return (
    <div className="space-y-8 pb-24 px-1">
      
      {/* 1. KPI GRID - EXECUTION SUMMARY */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 px-1">
            <TrendingUp className="text-slate-400" size={16} />
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">EXECUTION</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
            <StatCard 
            title="Completed" 
            value={totalCompleted} 
            icon={CheckCircle2} 
            colorClass="bg-emerald-50 text-emerald-600"
            subValue="Flows"
            delay={0.1}
            />
            <StatCard 
            title="Unfinished" 
            value={totalUnfinished} 
            icon={X} 
            colorClass="bg-rose-50 text-rose-600"
            subValue="Abandoned"
            delay={0.2}
            />
            <StatCard 
            title="Total Time" 
            value={totalDurationHours} 
            icon={Clock} 
            colorClass="bg-amber-50 text-amber-600"
            subValue="Hours"
            delay={0.3}
            />
            <StatCard 
            title="Decisions" 
            value={totalDecisions} 
            icon={RotateCcw} 
            colorClass="bg-indigo-50 text-indigo-600"
            subValue="Made"
            delay={0.4}
            />
        </div>
      </div>

      {/* 2. LIBRARY BREAKDOWN */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="space-y-4"
      >
        <div className="flex items-center gap-2 px-1">
          <PieChart className="text-slate-400" size={16} />
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">LIBRARY</h2>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex justify-around text-center">
            <div>
                <div className="text-2xl font-black text-slate-900">{sourceStats.created}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-1">Created</div>
            </div>
            <div className="w-px bg-slate-100"></div>
            <div>
                <div className="text-2xl font-black text-slate-900">{sourceStats.community}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-1">Community</div>
            </div>
            <div className="w-px bg-slate-100"></div>
            <div>
                <div className="text-2xl font-black text-slate-900">{sourceStats.manuals}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-1">Manuals</div>
            </div>
        </div>
      </motion.div>

      {/* 3. USER FLOWS LIST (Local Stats) */}
      {userFlowsList.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2 px-1">
            <BarChart3 className="text-slate-400" size={16} />
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">USED BY YOU</h2>
          </div>
          <div 
            className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden cursor-pointer hover:border-slate-300 transition-colors group"
            onClick={() => setShowAllUserFlows(true)}
          >
            {userFlowsList.slice(0, 3).map((flow, idx) => (
              <div 
                key={idx}
                className={cn(
                  "p-4 flex items-center justify-between",
                  idx !== Math.min(userFlowsList.length, 3) - 1 && "border-b border-slate-100"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-xs font-bold text-slate-400 border border-slate-100 shrink-0">
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-800 truncate">{flow.name}</div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide flex items-center gap-1">
                        <Clock size={10} /> {flow.avgDurationMin}m avg
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-lg shrink-0">
                  <span className="text-sm font-black text-slate-900">{flow.count}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Runs</span>
                </div>
              </div>
            ))}
            {userFlowsList.length > 3 && (
                <div className="p-3 bg-slate-50 text-center text-xs font-bold text-slate-500 uppercase tracking-wide border-t border-slate-100 group-hover:bg-slate-100 transition-colors flex items-center justify-center gap-1">
                    Show All ({userFlowsList.length}) <ChevronRight size={14} />
                </div>
            )}
          </div>
        </motion.div>
      )}

      {/* 4. COMMUNITY STATS & LIST */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="space-y-4"
      >
        <div className="flex items-center gap-2 px-1">
          <Users className="text-slate-400" size={16} />
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">COMMUNITY STATS</h2>
        </div>
        
        {/* Community KPI */}
        <div className="grid grid-cols-3 gap-3">
             <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center gap-1">
                 <Share2 className="text-blue-500 mb-1" size={20} />
                 <div className="text-xl font-black text-slate-900">{sharedFlows.length}</div>
                 <div className="text-[9px] font-bold text-slate-400 uppercase">Shared</div>
             </div>
             <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center gap-1">
                 <Download className="text-emerald-500 mb-1" size={20} />
                 <div className="text-xl font-black text-slate-900">{totalSharedUses}</div>
                 <div className="text-[9px] font-bold text-slate-400 uppercase">Total Uses</div>
             </div>
             <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center gap-1">
                 <Target className="text-violet-500 mb-1" size={20} />
                 <div className="text-xl font-black text-slate-900">{avgSharedAccuracy}%</div>
                 <div className="text-[9px] font-bold text-slate-400 uppercase">Avg Acc.</div>
             </div>
        </div>

        {/* Community Flows List */}
        {communityFlowsList.length > 0 ? (
            <div 
                className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden cursor-pointer hover:border-slate-300 transition-colors group"
                onClick={() => setShowAllCommunityFlows(true)}
            >
                {communityFlowsList.slice(0, 3).map((flow, idx) => (
                <div 
                    key={idx}
                    className={cn(
                    "p-4 flex items-center justify-between",
                    idx !== Math.min(communityFlowsList.length, 3) - 1 && "border-b border-slate-100"
                    )}
                >
                    <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-xs font-bold text-slate-400 border border-slate-100 shrink-0">
                        {idx + 1}
                    </div>
                    <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-800 truncate">{flow.name}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide flex items-center gap-2">
                            <span className="flex items-center gap-1"><Clock size={10} /> {flow.avgDurationMin}m avg</span>
                            <span className="flex items-center gap-1"><Target size={10} /> {Math.round(flow.avgAccuracy * 100)}% acc</span>
                        </div>
                    </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-lg shrink-0">
                    <span className="text-sm font-black text-slate-900">{flow.uses}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Uses</span>
                    </div>
                </div>
                ))}
                {communityFlowsList.length > 3 && (
                    <div className="p-3 bg-slate-50 text-center text-xs font-bold text-slate-500 uppercase tracking-wide border-t border-slate-100 group-hover:bg-slate-100 transition-colors flex items-center justify-center gap-1">
                        Show All ({communityFlowsList.length}) <ChevronRight size={14} />
                    </div>
                )}
            </div>
        ) : (
            <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                <Share2 className="mx-auto mb-2 opacity-20" size={24} />
                <p className="text-xs font-medium">Share flows to see community stats.</p>
            </div>
        )}
      </motion.div>

      {/* Modals */}
      <AnimatePresence>
        {showAllUserFlows && (
            <FlowListModal 
                title="Used by You" 
                items={userFlowsList} 
                onClose={() => setShowAllUserFlows(false)} 
                type="user"
            />
        )}
        {showAllCommunityFlows && (
            <FlowListModal 
                title="Community Usage" 
                items={communityFlowsList} 
                onClose={() => setShowAllCommunityFlows(false)} 
                type="community"
            />
        )}
      </AnimatePresence>
    </div>
  );
};
