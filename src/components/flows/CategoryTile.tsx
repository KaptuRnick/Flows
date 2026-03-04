import React from 'react';
import { FlowCategory } from '../../types';
import { cn, s } from '../../lib/utils';
import { 
  AlertOctagon, Home, Sparkles, Wrench, Hammer, Cpu, Palette, 
  Utensils, Users, Tent, HeartPulse, LayoutGrid 
} from 'lucide-react';

interface CategoryTileProps {
  category: FlowCategory;
  onClick: () => void;
}

const CATEGORY_CONFIG: Record<FlowCategory, { icon: React.ElementType, color: string }> = {
  'EMERGENCY': { icon: AlertOctagon, color: 'bg-red-100 text-red-600' },
  'HOME': { icon: Home, color: 'bg-blue-100 text-blue-600' },
  'CLEANING': { icon: Sparkles, color: 'bg-cyan-100 text-cyan-600' },
  'WORKSHOP': { icon: Wrench, color: 'bg-slate-100 text-slate-600' },
  'MAKER': { icon: Hammer, color: 'bg-orange-100 text-orange-600' },
  'TECH': { icon: Cpu, color: 'bg-indigo-100 text-indigo-600' },
  'CRAFTS': { icon: Palette, color: 'bg-pink-100 text-pink-600' },
  'KITCHEN': { icon: Utensils, color: 'bg-green-100 text-green-600' },
  'FAMILY': { icon: Users, color: 'bg-purple-100 text-purple-600' },
  'OUTDOORS': { icon: Tent, color: 'bg-emerald-100 text-emerald-600' },
  'HEALTH': { icon: HeartPulse, color: 'bg-rose-100 text-rose-600' },
  'ORGANIZATION': { icon: LayoutGrid, color: 'bg-teal-100 text-teal-600' },
};

export const CategoryTile: React.FC<CategoryTileProps> = ({ category, onClick }) => {
  const config = CATEGORY_CONFIG[category];
  const Icon = config.icon;

  return (
    <button 
      onClick={onClick}
      className={s("category:tile", "flex flex-col items-center justify-center p-[10%] bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all active:scale-95 aspect-square w-full")}
    >
      <div className={cn(
        "rounded-full flex items-center justify-center mb-[8%]",
        "w-[50%] h-[50%]",
        config.color
      )}>
        <Icon className="w-[60%] h-[60%]" />
      </div>
      <span className="text-[2.5vw] font-bold text-slate-700 uppercase tracking-tight text-center leading-tight">
        {category}
      </span>
    </button>
  );
};
