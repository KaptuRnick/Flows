import React, { useState } from 'react';
import { useApp } from '../../store';
import { Todo } from '../../types';
import { PlayCircle, CheckCircle2, Trash2, Share2, Archive } from 'lucide-react';
import { s } from '../../lib/utils';
import { ShareModal } from '../share/ShareModal';

interface TodosActiveProps {
  onOpenTodo: (todoId: string) => void;
}

export const TodosActive: React.FC<TodosActiveProps> = ({ onOpenTodo }) => {
  const { todos, deleteTodo, archiveTodo } = useApp();
  const [shareItem, setShareItem] = useState<Todo | null>(null);

  // Sort by created desc
  const activeTodos = todos.filter(t => !t.isCompleted).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-6">
      <ShareModal 
        isOpen={!!shareItem} 
        onClose={() => setShareItem(null)} 
        item={shareItem} 
      />

      <div className="grid gap-4">
        {activeTodos.length === 0 && (
          <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p>No active tasks.</p>
          </div>
        )}
        {activeTodos.map(todo => (
          <div 
            key={todo.id}
            onClick={() => onOpenTodo(todo.id)}
            className={s('card:primary')}
          >
            <div className="flex-1 min-w-0">
              <h3 className={s('text:title:sm')}>{todo.flowName}</h3>
              
              <div className="flex items-center gap-2 mt-0.5 h-5">
                <div className="flex items-center gap-1 text-blue-600 text-[9px] font-bold uppercase bg-blue-50 px-1.5 py-0.5 rounded-full">
                  <PlayCircle size={8} />
                  <span>{todo.steps.length - todo.history.length} left</span>
                </div>
                <p className={s('text:desc:xs')}>
                  {`Started ${new Date(todo.createdAt).toLocaleDateString()}`}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-0.5 shrink-0">
              <button 
                onClick={(e) => { 
                  e.stopPropagation(); 
                  setShareItem(todo);
                }}
                className={s('btn:icon', 'hover:text-blue-500 hover:bg-blue-50')}
                title="Share Todo"
              >
                <Share2 size={16} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); deleteTodo(todo.id); }}
                className={s('btn:icon', 'hover:text-red-500 hover:bg-red-50')}
                title="Delete Todo"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

