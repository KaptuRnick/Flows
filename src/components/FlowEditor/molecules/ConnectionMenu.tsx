import React from 'react';
import { useFlowEditor } from '../FlowEditorContext';
import { s } from '../../../lib/styleRegistry';
import { Step } from '../../../types';
import { ScrollArea } from '@radix-ui/react-scroll-area';

const StepItem: React.FC<{ step: Step; onClick: () => void }> = ({ step, onClick }) => (
  <button
    onClick={onClick}
    className={s(
      'editor:menu-item',
      'w-full text-left p-2 rounded-md hover:bg-slate-100 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500'
    )}
  >
    <span className="font-semibold">{step.title || 'Untitled Step'}</span>
    <span className="text-xs text-slate-500 ml-2">({step.id.substring(0, 8)})</span>
  </button>
);

export const ConnectionMenu: React.FC = () => {
  const {
    connectionMenu,
    closeConnectionMenu,
    connectionMenuOptions,
    handleMenuConnectionSelect,
    steps,
  } = useFlowEditor();

  if (!connectionMenu.isOpen || !connectionMenu.sourceStepId) return null;

  const sourceStep = steps.find(s => s.id === connectionMenu.sourceStepId);

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm animate-in fade-in-25"
        onClick={closeConnectionMenu}
      />
      <div
        className={s(
          'editor:menu-container',
          'fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ' +
            'bg-white border-2 border-slate-900 rounded-2xl shadow-2xl ' +
            'w-[400px] max-h-[80vh] flex flex-col p-4 ' +
            'animate-in fade-in zoom-in-95 duration-200'
        )}
      >
        <h2 className="text-lg font-bold mb-2 text-slate-800">Connect to...</h2>
        <p className="text-sm text-slate-600 mb-4">
          Connecting from:{' '}
          <span className="font-semibold text-slate-700">
            {sourceStep?.title || 'Untitled Step'}
          </span>
        </p>

        <ScrollArea className="flex-grow overflow-y-auto -mr-4 pr-4">
          <div className="flex flex-col gap-1">
            {connectionMenuOptions.map(step => (
              <StepItem
                key={step.id}
                step={step}
                onClick={() => handleMenuConnectionSelect(step.id)}
              />
            ))}
          </div>
        </ScrollArea>

        <div className="mt-4 pt-4 border-t border-slate-200">
          <button
            onClick={() => handleMenuConnectionSelect(null)}
            className={s(
              'editor:menu-disconnect',
              'w-full text-left p-2 rounded-md text-red-600 hover:bg-red-50 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-red-500'
            )}
          >
            Disconnect
          </button>
        </div>
      </div>
    </>
  );
};
