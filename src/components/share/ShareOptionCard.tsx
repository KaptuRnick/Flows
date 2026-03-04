import React from 'react';
import { s } from '../../lib/utils';

interface ShareOptionCardProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const ShareOptionCard: React.FC<ShareOptionCardProps> = ({
  title,
  description,
  icon,
  children,
  className = '',
  disabled = false,
}) => {
  return (
    <div className={s("share:card", `p-4 rounded-xl border transition-all ${
      disabled 
        ? 'bg-gray-50 border-gray-100 opacity-70' 
        : 'bg-white border-gray-200 shadow-sm hover:border-indigo-200 hover:shadow-md'
    }`, className)}>
      <div className="flex items-start gap-3 mb-3">
        {icon && (
          <div className={s("share:icon-wrapper", `p-2 rounded-lg ${disabled ? 'bg-gray-100 text-gray-400' : 'bg-indigo-50 text-indigo-600'}`)}>
            {icon}
          </div>
        )}
        <div>
          <h3 className={s("share:title", `font-semibold text-sm ${disabled ? 'text-gray-500' : 'text-gray-900'}`)}>
            {title}
          </h3>
          <p className={s("share:description", "text-xs text-gray-500 mt-1 leading-relaxed")}>
            {description}
          </p>
        </div>
      </div>
      <div className="mt-2">
        {children}
      </div>
    </div>
  );
};
