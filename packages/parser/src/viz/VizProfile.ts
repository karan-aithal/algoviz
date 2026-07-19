export interface VizProfile {
  off: boolean;
  window?: { left: string; right: string }; // variable names
  pointerRoles: Record<string, string>; // varName -> role
  freqMaps: { map: string; need?: string }[];
  sets: string[];
  charts: string[];
  boards: { name: string; boxSize?: number }[];
  aggregates: string[]; // variable names
}

export function emptyProfile(): VizProfile {
  return {
    off: false,
    pointerRoles: {},
    freqMaps: [],
    sets: [],
    charts: [],
    boards: [],
    aggregates: [],
  };
}
