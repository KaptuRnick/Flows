import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { DefaultFlowView, DefaultTodoView, UserPreferences } from '../../types';

interface PreferencesProps {
  preferences: UserPreferences;
  onUpdate: (newPreferences: UserPreferences) => void;
}

export const Preferences: React.FC<PreferencesProps> = ({ preferences, onUpdate }) => {

  const handleFlowViewChange = (view: DefaultFlowView) => {
    onUpdate({ ...preferences, defaultFlowView: view });
  };

  const handleTodoViewChange = (view: DefaultTodoView) => {
    onUpdate({ ...preferences, defaultTodoView: view });
  };

  const Option: React.FC<{ label: string; selected: boolean; onClick: () => void }> = ({ label, selected, onClick }) => (
    <div 
      className={cn(
        "flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors",
        selected ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-100"
      )}
      onClick={onClick}
    >
      <span>{label}</span>
      {selected && <ChevronRight size={16} />}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Default Flows View</h3>
        <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100">
          <Option 
            label="Personal Flows" 
            selected={preferences.defaultFlowView === 'personal'} 
            onClick={() => handleFlowViewChange('personal')} 
          />
          <Option 
            label="Community Flows" 
            selected={preferences.defaultFlowView === 'community'} 
            onClick={() => handleFlowViewChange('community')} 
          />
          <Option 
            label="Manuals" 
            selected={preferences.defaultFlowView === 'manuals'} 
            onClick={() => handleFlowViewChange('manuals')} 
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Default Todos View</h3>
        <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100">
          <Option 
            label="Active Todos" 
            selected={preferences.defaultTodoView === 'active'} 
            onClick={() => handleTodoViewChange('active')} 
          />
          <Option 
            label="Todos History" 
            selected={preferences.defaultTodoView === 'history'} 
            onClick={() => handleTodoViewChange('history')} 
          />
          <Option 
            label="Todos Stats" 
            selected={preferences.defaultTodoView === 'stats'} 
            onClick={() => handleTodoViewChange('stats')} 
          />
        </div>
      </div>
    </div>
  );
};
