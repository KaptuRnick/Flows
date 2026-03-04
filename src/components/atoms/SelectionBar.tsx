import React from 'react';
import { motion } from 'framer-motion';

interface SelectionBarProps {
  isVisible: boolean;
  mainTabIndex: number; // 0 for Flows, 1 for Todos
  subTabIndex: number;  // 0, 1, 2
  color?: string;
}

/**
 * A dynamic bridge element that connects the active sub-tab to the active main-tab.
 * It uses an SVG path to create a visual continuity between the two navigation bars.
 */
export const SelectionBar: React.FC<SelectionBarProps> = ({ 
  isVisible,
  mainTabIndex,
  subTabIndex,
  color
}) => {
  // Constants for the sub-tabs (3 tabs = 33.33% each)
  const tabWidth = 33.333;
  
  // Padding to match the internal p-1 (4px) of the containers + extra safety
  // On a 384px container, 4px is roughly 1.04%. 
  // We use 2.5% to ensure it's well within the rounded corners of the buttons.
  const PADDING = 2.5; 
  const innerWidth = 100 - (PADDING * 2);
  const innerTabWidth = innerWidth / 3;

  // Calculate dynamic edges based on the requested logic
  let left = PADDING;
  let right = 100 - PADDING;

  if (mainTabIndex === 0) {
    // FLOWS: Anchor to the left edge of buttons
    left = PADDING;
    right = PADDING + (subTabIndex + 1) * innerTabWidth;
  } else {
    // TODOS: Anchor to the right edge of buttons
    left = PADDING + subTabIndex * innerTabWidth;
    right = 100 - PADDING;
  }
  
  // The color depends on the main tab
  const activeColor = color || (mainTabIndex === 0 ? "#7c3aed" : "#f97316"); // Violet or Orange

  return (
    <div className="fixed bottom-[40px] left-1/2 -translate-x-1/2 w-full max-w-sm h-[78px] pointer-events-none z-[10] overflow-visible">
      <svg 
        viewBox="0 0 100 100" 
        preserveAspectRatio="none" 
        className="w-full h-full overflow-visible"
      >
          <motion.rect
            initial={false}
            animate={{
              x: left,
              width: right - left,
              fill: activeColor,
              opacity: isVisible ? 0.8 : 0 // Slightly translucent for a modern look
            }}
            y="0"
            height="100"
            transition={{ type: "spring", bounce: 0.1, duration: 0.5 }}
          />
      </svg>
    </div>
  );
};
