import React, { useState, useEffect } from 'react';
import { FlowsPersonal } from './flows/FlowsPersonal';
import { FlowsCommunity } from './flows/FlowsCommunity';
import { FlowsManuals } from './flows/FlowsManuals';
import { AddFlowModal } from './flows/AddFlowModal';
import { cn, s } from '../lib/utils';
import { User, Users, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../store';
import { DefaultFlowView } from '../types';

interface FlowsViewProps {
  onEditFlow: (flowId: string) => void;
  onStartTodo: (todoId: string) => void;
  isCreating: boolean;
  onCancelCreate: () => void;
  defaultFlowView: DefaultFlowView; // New prop for default view
}

type TabType = 'personal' | 'community' | 'manuals';

const flowViewMapping: Record<DefaultFlowView, number> = {
  personal: 0,
  community: 1,
  manuals: 2,
};

export const FlowsView: React.FC<FlowsViewProps> = (props) => {
  const { setActiveSubTabIndex } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>(props.defaultFlowView);
  const [isCommunitySubView, setIsCommunitySubView] = useState(false);

  // Initialize activeTab and subTabIndex from props on mount or when defaultFlowView changes
  useEffect(() => {
    setActiveTab(props.defaultFlowView);
    setActiveSubTabIndex(flowViewMapping[props.defaultFlowView]);
  }, [props.defaultFlowView, setActiveSubTabIndex]);

  const handleTabChange = (tab: TabType, index: number) => {
    setActiveTab(tab);
    setActiveSubTabIndex(index);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'personal':
        return <FlowsPersonal onEditFlow={props.onEditFlow} onStartTodo={props.onStartTodo} />;
      case 'community':
        return <FlowsCommunity 
          onEditFlow={props.onEditFlow} 
          onViewChange={(isSub) => setIsCommunitySubView(isSub)} 
        />;
      case 'manuals':
        return <FlowsManuals onEditFlow={props.onEditFlow} onStartTodo={props.onStartTodo} />;
    }
  };

  // Determine if the main content area should be scrollable
  const isScrollable = activeTab !== 'community' || isCommunitySubView;

  return (
    <div className="flex flex-col h-full relative bg-bg-primary transition-colors duration-300">
      <div className={cn(
        "flex-1 flex flex-col",
        isScrollable 
          ? "overflow-y-auto p-4 pb-40" 
          : "p-[6vw] pb-[calc(6vw+76px)] overflow-hidden justify-center items-center"
      )}>
        <div className="w-full mt-2">
          {renderContent()}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-[76px] px-2 py-1 flex justify-around items-center transition-colors duration-300">
        {/* Background Layer - z-0 to stay below bridge */}
        <div className={s("subnav:background", "absolute inset-0 bg-bg-primary z-0 transition-colors duration-300")} />
        
        <div className={s("subnav:container", "flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-full max-w-sm relative overflow-hidden z-20")}>
          <button
            onClick={() => handleTabChange('personal', 0)}
            className={s("subnav:button", cn(
              "flex-1 py-3 flex flex-col items-center gap-1 rounded-xl transition-colors z-10",
              activeTab === 'personal' ? "text-white" : "text-slate-400 hover:text-slate-600"
            ))}
          >
            <User size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wide">Personal</span>
          </button>
          
          <button
            onClick={() => handleTabChange('community', 1)}
            className={s("subnav:button", cn(
              "flex-1 py-3 flex flex-col items-center gap-1 rounded-xl transition-colors z-10",
              activeTab === 'community' ? "text-white" : "text-slate-400 hover:text-slate-600"
            ))}
          >
            <Users size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wide">Community</span>
          </button>

          <button
            onClick={() => handleTabChange('manuals', 2)}
            className={s("subnav:button", cn(
              "flex-1 py-3 flex flex-col items-center gap-1 rounded-xl transition-colors z-10",
              activeTab === 'manuals' ? "text-white" : "text-slate-400 hover:text-slate-600"
            ))}
          >
            <BookOpen size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wide">Manuals</span>
          </button>

          {/* Active indicator */}
          <motion.div
            className={s("subnav:active-indicator", "absolute inset-y-1 bg-violet-600 rounded-xl shadow-sm")}
            initial={false}
            animate={{
              left: activeTab === 'personal' ? '4px' : activeTab === 'community' ? 'calc(33.33% + 2px)' : 'calc(66.66% + 2px)',
              width: 'calc(33.33% - 4px)',
            }}
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          />
        </div>
      </div>

      {props.isCreating && (
        <AddFlowModal 
          onClose={props.onCancelCreate} 
          onCreated={(id) => {
            props.onCancelCreate();
            props.onEditFlow(id);
          }} 
        />
      )}
    </div>
  );
};
