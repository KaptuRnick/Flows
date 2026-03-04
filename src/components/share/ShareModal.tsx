import React from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShareableItem } from '../../types/share';
import { ShareLinkSection } from './ShareLinkSection';
import { ShareCollaborationSection } from './ShareCollaborationSection';
import { s } from '../../lib/utils';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ShareableItem | null;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, item }) => {
  if (!item) return null;

  const isFlow = item.type === 'flow';
  const isPersonal = isFlow ? (item as any).source !== 'community' && (item as any).source !== 'manual' : true;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className={s('modal:container')}>
              
              {/* Header */}
              <div className={s('modal:header')}>
                <div>
                  <h2 className={s('text:title:md')}>Share {isFlow ? 'Flow' : 'Todo'}</h2>
                  <p className={s('text:desc:xs', 'mt-0.5 truncate max-w-[250px]')}>
                    {isFlow ? (item as any).name : (item as any).flowName}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className={s('btn:icon', 'p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6 overflow-y-auto">
                <ShareLinkSection item={item} />
                
                {isPersonal && (
                  <>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-gray-200"></div>
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-white px-2 text-xs text-gray-400 uppercase tracking-wider">
                          Advanced Options
                        </span>
                      </div>
                    </div>

                    <ShareCollaborationSection item={item} isLoggedIn={false} />
                  </>
                )}
              </div>

              {/* Footer */}
              <div className={s('modal:footer')}>
                <p className="text-xs text-gray-400">
                  {isPersonal 
                    ? "Shared links are secure and expire automatically."
                    : "This is a direct link to the original content."}
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

