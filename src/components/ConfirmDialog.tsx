import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  onClose?: () => void;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  onClose,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = false
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-bg-primary rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 relative transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose || onCancel}
          className="absolute top-4 right-4 p-1 text-text-tertiary hover:text-text-primary hover:bg-bg-secondary rounded-full transition-all"
        >
          <X size={20} />
        </button>
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-full ${isDestructive ? 'bg-status-error-bg text-status-error-text' : 'bg-status-info-bg text-status-info-text'}`}>
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-text-primary mb-2">{title}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{message}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-bg-secondary px-6 py-4 flex justify-end gap-3 border-t border-border-default transition-colors">
          <button
            onClick={(e) => {
                e.stopPropagation();
                onCancel();
            }}
            className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={(e) => {
                e.stopPropagation();
                onConfirm();
            }}
            className={`px-4 py-2 text-sm font-medium text-text-inverse rounded-lg shadow-sm transition-colors ${
              isDestructive 
                ? 'bg-status-error-text hover:opacity-90' 
                : 'bg-status-info-text hover:opacity-90'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
