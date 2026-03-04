import React from 'react';
import { Flow } from '../../types';
import { calculateAccuracy } from '../../services/flowComparisonService';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowRight, Check, X, GitCompare } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FlowUpdateModalProps {
  isOpen: boolean;
  currentFlow: Flow;
  newFlow: Flow;
  onAccept: () => void;
  onReject: () => void;
}

export const FlowUpdateModal: React.FC<FlowUpdateModalProps> = ({
  isOpen,
  currentFlow,
  newFlow,
  onAccept,
  onReject
}) => {
  if (!isOpen) return null;

  const accuracy = calculateAccuracy(newFlow, currentFlow);
  const diffPercent = Math.round((1 - accuracy) * 100);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-indigo-600 p-6 text-white">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <GitCompare size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold">Update Available</h2>
                <p className="text-indigo-200 text-xs font-medium uppercase tracking-wider">
                  Version {newFlow.version}
                </p>
              </div>
            </div>
            <p className="text-indigo-100 text-sm leading-relaxed">
              A newer version of this official flow is available. Your current version differs by {diffPercent}%.
            </p>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between gap-4 text-sm">
              <div className="flex-1 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                <div className="text-xs font-bold text-slate-400 uppercase mb-1">Your Version</div>
                <div className="font-mono font-bold text-slate-700">v{currentFlow.version || '1.0.0'}</div>
              </div>
              <ArrowRight className="text-slate-300" size={20} />
              <div className="flex-1 p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-center">
                <div className="text-xs font-bold text-indigo-400 uppercase mb-1">New Version</div>
                <div className="font-mono font-bold text-indigo-700">v{newFlow.version}</div>
              </div>
            </div>

            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex gap-3">
              <AlertCircle className="text-amber-600 shrink-0" size={20} />
              <div className="text-xs text-amber-800 leading-relaxed">
                <span className="font-bold block mb-1">Decision Required</span>
                Updating will overwrite your structural changes. If you reject, you'll keep your custom version but future stats will be flagged as legacy.
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onReject}
                className="flex items-center justify-center gap-2 p-4 rounded-xl font-bold text-slate-600 hover:bg-slate-50 border border-slate-200 transition-colors"
              >
                <X size={18} />
                Keep Mine
              </button>
              <button
                onClick={onAccept}
                className="flex items-center justify-center gap-2 p-4 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
              >
                <Check size={18} />
                Update Flow
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
