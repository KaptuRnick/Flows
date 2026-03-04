import React, { useState } from 'react';
import { useApp } from '../store';
import { PlayCircle, Clock, BarChart3 } from 'lucide-react';
import { cn, s } from '../lib/utils';
import { motion } from 'framer-motion';
import { TodosActive } from './todos/TodosActive';
import { TodosHistory } from './todos/TodosHistory';
import { TodosStats } from './todos/TodosStats';

interface TodosViewProps {
  onOpenTodo: (todoId: string) => void;
}

type TabType = 'active' | 'history' | 'stats';

export const TodosView: React.FC<TodosViewProps> = ({ onOpenTodo }) => {
  const { setActiveSubTabIndex } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('active');

  const handleTabChange = (tab: TabType, index: number) => {
    setActiveTab(tab);
    setActiveSubTabIndex(index);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'active':
        return <TodosActive onOpenTodo={onOpenTodo} />;
      case 'history':
        return <TodosHistory />;
      case 'stats':
        return <TodosStats />;
    }
  };

  return (
    <div className="flex flex-col h-full relative bg-bg-primary transition-colors duration-300">
      <div className="flex-1 overflow-y-auto p-4 pb-40">
        <div className="w-full mt-2">
          {renderContent()}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-[76px] px-2 py-1 flex justify-around items-center transition-colors duration-300">
        {/* Background Layer - z-0 to stay below bridge */}
        <div className={s("subnav:background", "absolute inset-0 bg-bg-primary z-0 transition-colors duration-300")} />
        
        <div className={s("subnav:container", "flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-full max-w-sm relative overflow-hidden z-20")}>
          <button
            onClick={() => handleTabChange('active', 0)}
            className={s("subnav:button", cn(
              "flex-1 py-3 flex flex-col items-center gap-1 rounded-xl transition-colors z-10",
              activeTab === 'active' ? "text-white" : "text-slate-400 hover:text-slate-600"
            ))}
          >
            <PlayCircle size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wide">Active</span>
          </button>
          
          <button
            onClick={() => handleTabChange('history', 1)}
            className={s("subnav:button", cn(
              "flex-1 py-3 flex flex-col items-center gap-1 rounded-xl transition-colors z-10",
              activeTab === 'history' ? "text-white" : "text-slate-400 hover:text-slate-600"
            ))}
          >
            <Clock size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wide">History</span>
          </button>

          <button
            onClick={() => handleTabChange('stats', 2)}
            className={s("subnav:button", cn(
              "flex-1 py-3 flex flex-col items-center gap-1 rounded-xl transition-colors z-10",
              activeTab === 'stats' ? "text-white" : "text-slate-400 hover:text-slate-600"
            ))}
          >
            <BarChart3 size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wide">Stats</span>
          </button>

          {/* Active indicator */}
          <motion.div
            className={s("subnav:active-indicator", "absolute inset-y-1 bg-orange-500 rounded-xl shadow-sm")}
            initial={false}
            animate={{
              left: activeTab === 'active' ? '4px' : activeTab === 'history' ? 'calc(33.33% + 2px)' : 'calc(66.66% + 2px)',
              width: 'calc(33.33% - 4px)',
            }}
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          />
        </div>
      </div>
    </div>
  );
};

