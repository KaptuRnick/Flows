import React, { useState } from 'react';
import { useApp } from '../../store';
import { X } from 'lucide-react';

interface AddFlowModalProps {
  onClose: () => void;
  onCreated: (id: string) => void;
}

export const AddFlowModal: React.FC<AddFlowModalProps> = ({ onClose, onCreated }) => {
  const { addFlow } = useApp();
  const [newFlowName, setNewFlowName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFlowName.trim()) {
      const newId = addFlow(newFlowName.trim());
      setNewFlowName('');
      onCreated(newId);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-bg-primary rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 transition-colors">
        <div className="p-4 border-b border-border-default flex items-center justify-between bg-bg-secondary transition-colors">
          <h3 className="text-lg font-bold text-text-primary">Create New Flow</h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-bg-tertiary rounded-full transition-colors text-text-tertiary"
          >
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleCreate} className="p-6">
          <div className="mb-6">
            <label htmlFor="flowName" className="block text-sm font-medium text-text-secondary mb-2">
              Name your flow
            </label>
            <input
              id="flowName"
              autoFocus
              type="text"
              placeholder="e.g., Morning Routine, Car Maintenance..."
              value={newFlowName}
              onChange={(e) => setNewFlowName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border-default bg-bg-primary text-text-primary focus:border-text-primary focus:ring-1 focus:ring-text-primary outline-none transition-all text-lg"
            />
          </div>
          
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-text-secondary font-medium hover:bg-bg-secondary rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newFlowName.trim()}
              className="px-5 py-2.5 bg-status-success-text text-text-inverse rounded-xl font-medium disabled:opacity-50 hover:opacity-90 shadow-sm transition-all active:scale-95"
            >
              Create Flow
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
