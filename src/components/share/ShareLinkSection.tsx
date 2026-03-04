import React from 'react';
import { Link, Check, Copy } from 'lucide-react';
import { ShareableItem } from '../../types/share';
import { useShare } from '../../hooks/useShare';
import { ShareOptionCard } from './ShareOptionCard';
import { ExpirationBadge } from './ExpirationBadge';

interface ShareLinkSectionProps {
  item: ShareableItem;
}

export const ShareLinkSection: React.FC<ShareLinkSectionProps> = ({ item }) => {
  const { shareLink, copied, copyToClipboard } = useShare(item);
  const isFlow = item.type === 'flow';
  const isPersonal = isFlow ? (item as any).source !== 'community' && (item as any).source !== 'manual' : true;

  const title = isPersonal ? "Quick Share (Snapshot)" : "Direct Link";
  const description = isPersonal
    ? `Generate a temporary link that allows the recipient to copy this ${isFlow ? 'Flow' : 'Todo'} 1:1 to their app.`
    : `Share a direct link to this ${isFlow ? 'Flow' : 'Todo'} in the ${isFlow && (item as any).source === 'manual' ? 'Manuals' : 'Community'} section.`;

  return (
    <ShareOptionCard
      title={title}
      description={description}
      icon={<Link className="w-5 h-5" />}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between mb-1">
          {isPersonal ? <ExpirationBadge /> : <div className="h-6" />}
          <span className="text-xs text-gray-400">{isPersonal ? 'Read-only copy' : 'Original content'}</span>
        </div>
        
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              readOnly
              value={shareLink}
              className="w-full pl-3 pr-10 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <div className="absolute right-0 top-0 h-full w-10 bg-gradient-to-l from-gray-50 to-transparent pointer-events-none" />
          </div>
          
          <button
            onClick={copyToClipboard}
            className={`flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              copied
                ? 'bg-green-100 text-green-700 border border-green-200'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow'
            }`}
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <div className="flex items-center gap-2">
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </div>
            )}
          </button>
        </div>
      </div>
    </ShareOptionCard>
  );
};
