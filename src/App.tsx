/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppProvider } from './store';
import { useApp } from './store';
import { FlowsView } from './components/FlowsView';
import { FlowEditor } from './components/FlowEditor';
import { TodosView } from './components/TodosView';
import { TodoRunner } from './components/TodoRunner';
import { AppHeader } from './components/organisms/AppHeader';
import { LayoutList, CheckSquare, Plus, X as CloseIcon, Play } from 'lucide-react';
import { cn, s } from './lib/utils';
import { motion } from 'framer-motion';
import { SelectionBar } from './components/atoms/SelectionBar';

import { ShareModal } from './components/share/ShareModal';
import { DefaultFlowView, DefaultTodoView } from './types';

type ViewState = 
  | { type: 'flows' }
  | { type: 'editor', flowId: string }
  | { type: 'todos' }
  | { type: 'runner', todoId: string };

// Mappings from preference strings to sub-tab indices
const flowViewMapping: Record<DefaultFlowView, number> = {
  personal: 0,
  community: 1,
  manuals: 2,
};

const todoViewMapping: Record<DefaultTodoView, number> = {
  active: 0,
  history: 1,
  stats: 2,
};

function Main() {
  const { flows, startTodo, activeSubTabIndex, setActiveSubTabIndex, preferences } = useApp();
  const [view, setView] = useState<ViewState>({ type: 'flows' });
  const [isCreatingFlow, setIsCreatingFlow] = useState(false);
  const [isSelectingFlow, setIsSelectingFlow] = useState(false);

  // Effect to manage global user-select based on dragging state from edytor context
  // Note: This needs to be handled carefully because FlowEditorContext is only available inside FlowEditor
  // For now, we'll implement a simpler solution inside the FlowEditor itself or via a global event listener

  // Effect to update activeSubTabIndex when main view changes based on preferences
  useEffect(() => {
    if (view.type === 'flows') {
      setActiveSubTabIndex(flowViewMapping[preferences.defaultFlowView]);
    } else if (view.type === 'todos') {
      setActiveSubTabIndex(todoViewMapping[preferences.defaultTodoView]);
    }
  }, [view.type, preferences.defaultFlowView, preferences.defaultTodoView, setActiveSubTabIndex]);

  const handleStartTodo = (flowId: string) => {
    const todoId = startTodo(flowId);
    if (todoId) {
      setView({ type: 'runner', todoId });
      setIsSelectingFlow(false);
    }
  };

  const renderView = () => {
    switch (view.type) {
      case 'flows':
        return (
          <FlowsView 
            onEditFlow={(id) => setView({ type: 'editor', flowId: id })}
            isCreating={isCreatingFlow}
            onCancelCreate={() => setIsCreatingFlow(false)}
            onStartTodo={(id) => {
               setView({ type: 'runner', todoId: id });
            }}
            defaultFlowView={preferences.defaultFlowView}
          />
        );
      case 'editor':
        return <FlowEditor flowId={view.flowId} onBack={() => setView({ type: 'flows' })} />;
      case 'todos':
        return (
          <TodosView 
            onOpenTodo={(id) => setView({ type: 'runner', todoId: id })}
            defaultTodoView={preferences.defaultTodoView}
          />
        );
      case 'runner':
        return <TodoRunner todoId={view.todoId} onBack={() => setView({ type: 'todos' })} />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-bg-primary text-text-primary overflow-hidden transition-colors duration-300">
      {/* Global App Header - Only visible in main views */}
      {(view.type === 'flows' || view.type === 'todos') && <AppHeader />}

      <div className="flex-1 overflow-hidden relative">
        {renderView()}
      </div>

      {/* Selection Bar - Dynamic bridge between content and footer */}
      {(view.type === 'flows' || view.type === 'todos') && (
        <SelectionBar 
          isVisible={true} 
          mainTabIndex={view.type === 'flows' ? 0 : 1}
          subTabIndex={activeSubTabIndex}
        />
      )}
      
      {/* Bottom Nav - Universal */}
      {(view.type === 'flows' || view.type === 'todos') && (
        <div className="p-2 flex justify-center items-center pb-safe h-20 relative transition-colors duration-300">
          {/* Background Layer - z-0 to stay below bridge */}
          <div className={s("nav:background", "absolute inset-0 bg-bg-primary z-0 transition-colors duration-300")} />
          
          <div className={s("nav:container", "flex bg-bg-tertiary p-1 rounded-2xl w-full max-w-sm relative overflow-hidden z-20")}>
            {/* Active indicator */}
            <motion.div
              className={s("nav:active-indicator", cn(
                "absolute inset-y-1 rounded-xl shadow-sm transition-colors duration-300 z-0 left-1",
                view.type === 'flows' ? "bg-violet-600" : "bg-orange-500"
              ))}
              initial={false}
              animate={{
                x: view.type === 'flows' ? '0%' : '100%',
                width: 'calc(50% - 2px)'
              }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
            />

            <button 
              onClick={() => setView({ type: 'flows' })}
              className={s("nav:button", cn(
                "flex-1 flex flex-col items-center gap-1 p-2 rounded-xl transition-colors z-10 relative",
                view.type === 'flows' ? "text-text-inverse" : "text-text-tertiary hover:text-text-secondary"
              ))}
            >
              <LayoutList size={20} />
              <span className="text-[10px] font-bold uppercase tracking-wide">Flows</span>
            </button>

            <button 
              onClick={() => setView({ type: 'todos' })}
              className={s("nav:button", cn(
                "flex-1 flex flex-col items-center gap-1 p-2 rounded-xl transition-colors z-10 relative",
                view.type === 'todos' ? "text-text-inverse" : "text-text-tertiary hover:text-text-secondary"
              ))}
            >
              <CheckSquare size={20} />
              <span className="text-[10px] font-bold uppercase tracking-wide">Todos</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Add Button - Below modals (z-40) */}
      {(view.type === 'flows' || view.type === 'todos') && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
           <button 
              onClick={() => {
                if (view.type === 'flows') {
                    setIsCreatingFlow(true);
                } else {
                    setIsSelectingFlow(true);
                }
              }}
              className="bg-status-success-text text-text-inverse p-4 rounded-full shadow-2xl transition-all active:scale-95 border-4 border-bg-primary transition-colors duration-300"
            >
              <Plus size={32} />
            </button>
        </div>
      )}

      {/* Flow Selection Modal for Add Todo */}
      {isSelectingFlow && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-bg-primary w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300 transition-colors">
            <div className="p-6 border-b border-border-default flex justify-between items-center">
              <h2 className="text-xl font-bold text-text-primary">Start New Task</h2>
              <button 
                onClick={() => setIsSelectingFlow(false)}
                className="p-2 hover:bg-bg-secondary rounded-full text-text-tertiary"
              >
                <CloseIcon size={24} />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
              {flows.length === 0 ? (
                <div className="text-center py-8 text-text-tertiary">
                  <p>No flows available. Create one first.</p>
                </div>
              ) : (
                flows.map(flow => (
                  <button
                    key={flow.id}
                    onClick={() => handleStartTodo(flow.id)}
                    className="w-full flex items-center justify-between p-4 bg-bg-secondary hover:bg-bg-tertiary rounded-2xl transition-colors group"
                  >
                    <div className="text-left">
                      <h3 className="font-bold text-text-primary group-hover:text-status-info-text transition-colors">{flow.name}</h3>
                      <p className="text-xs text-text-tertiary">
                        {flow.steps.filter(s => s.type !== 'begin' && s.type !== 'end').length} steps
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-bg-primary rounded-full flex items-center justify-center shadow-sm text-text-tertiary group-hover:text-status-success-text group-hover:scale-110 transition-all">
                      <Play size={18} fill="currentColor" className="ml-0.5" />
                    </div>
                  </button>
                ))
              )}
            </div>
            <div className="p-6 bg-bg-secondary transition-colors">
              <button 
                onClick={() => {
                  setIsSelectingFlow(false);
                  setView({ type: 'flows' });
                  setIsCreatingFlow(true);
                }}
                className="w-full py-3 text-text-secondary font-medium text-sm hover:text-text-primary transition-colors"
              >
                + Create New Flow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
}
