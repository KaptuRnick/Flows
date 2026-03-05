/**
 * Style Registry
 * 
 * Use this file to centralize and override styles across the application.
 * The keys here can be used in the `s()` or `cn()` function to apply 
 * global styles that override hardcoded ones.
 */

export const styleRegistry: Record<string, string> = {
  // Global Overrides
  "card:primary": "bg-white border-slate-200 shadow-sm rounded-2xl p-4",
  "button:indigo": "bg-indigo-600 text-white shadow-sm",
  "text:title": "text-lg font-bold text-slate-900",
  "badge:amber": "bg-amber-100 text-amber-800 border-amber-200",

  // Flow Editor UI (Optimized for Touch - No Hover)
  "editor:node-handle": "bg-white border-2 border-slate-900 shadow-md transition-transform active:scale-110",
  "editor:action-button": "bg-white border-2 border-slate-900 shadow-md rounded-full flex items-center justify-center transition-transform active:scale-90",
  "editor:action-button-green": "bg-emerald-500 border-2 border-slate-900 shadow-md rounded-full flex items-center justify-center transition-transform active:scale-90",
  "editor:status-badge-index": "bg-white border-2 border-slate-900 shadow-md text-slate-900 font-bold",
  "editor:status-badge-orphan": "bg-white border-2 border-slate-900 shadow-md text-red-600 font-bold uppercase text-[10px] px-2 py-1 flex items-center gap-1.5 rounded-full",

  // Share Modal Specific
  "share:card": "", 
  "share:icon-wrapper": "", 
  "share:title": "",
  "share:description": "",

  // Flow Cards Specific
  "flow:card": "hover:border-indigo-300 hover:shadow-md",
  "flow:title": "text-slate-900 font-bold",

  // Navigation & UI (Global Overrides)
  "nav:background": "bg-bg-primary border-none shadow-none",
  "nav:container": "border-none shadow-none rounded-t-none",
  "nav:active-indicator": "shadow-none rounded-t-none",
  "nav:button": "rounded-t-none",
  "subnav:background": "bg-bg-primary border-none shadow-none",
  "subnav:container": "border-none shadow-none rounded-b-none",
  "subnav:active-indicator": "shadow-none rounded-b-none",
  "subnav:button": "rounded-b-none",
  "category:tile": "border-none shadow-none",
};

export type StyleKey = keyof typeof styleRegistry;

/**
 * Utility to get style from registry
 */
export function s(key: StyleKey, defaultClass: string = ""): string {
  return styleRegistry[key] || defaultClass;
}
