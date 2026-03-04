import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface ActionIconProps {
  icon: LucideIcon;
  size?: number;
  className?: string;
  color?: string;
}

export const ActionIcon: React.FC<ActionIconProps> = ({ icon: Icon, size = 18, className, color }) => {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <Icon size={size} color={color} />
    </div>
  );
};
