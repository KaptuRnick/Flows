import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface ActionIconProps {
  icon: LucideIcon;
  size?: number;
  className?: string;
  color?: string;
  strokeWidth?: number;
}

export const ActionIcon: React.FC<ActionIconProps> = ({ 
  icon: Icon, 
  size = 18, 
  className, 
  color,
  strokeWidth = 2.5
}) => {
  return (
    <div className={cn("flex items-center justify-center relative", className)}>
      {/* Black outline/shadow for the icon itself to make it pop against any background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20 blur-[0.5px] translate-y-[0.5px]">
         <Icon size={size} color="black" strokeWidth={strokeWidth + 0.5} />
      </div>
      <Icon size={size} color={color} strokeWidth={strokeWidth} className="relative z-10" />
    </div>
  );
};
