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
  "button:indigo": "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm",
  "text:title": "text-lg font-bold text-slate-900",
  "badge:amber": "bg-amber-100 text-amber-800 border-amber-200",

  // Share Modal Specific
  "share:card": "", // Leave empty to use hardcoded defaults, or override here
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
