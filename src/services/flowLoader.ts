import { Flow } from '../types';

// Load community flows
const communityModules = import.meta.glob('../data/examples/community/*.json', { eager: true });
const communityFlows: Flow[] = Object.values(communityModules).map((mod: any) => mod.default || mod);

// Load manual flows
const manualModules = import.meta.glob('../data/examples/manuals/*.json', { eager: true });
const manualFlows: Flow[] = Object.values(manualModules).map((mod: any) => mod.default || mod);

// Load default flows
const defaultModules = import.meta.glob('../data/default/*.json', { eager: true });
const defaultFlows: Flow[] = Object.values(defaultModules).map((mod: any) => mod.default || mod);

export const getCommunityFlows = (): Flow[] => {
  return communityFlows;
};

export const getManualFlows = (): Flow[] => {
  return manualFlows;
};

export const getDefaultFlows = (): Flow[] => {
  return defaultFlows;
};
