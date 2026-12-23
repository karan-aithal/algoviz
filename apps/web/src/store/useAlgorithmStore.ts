import { create } from "zustand";
import type { Finding } from "../services/trace/recognize";

interface AlgorithmStoreState {
  selectedName: string | null;
  availableNames: readonly string[];
  /** what the last run was recognised as */
  findings: readonly Finding[];
  setSelected(name: string): void;
  setFindings(findings: readonly Finding[]): void;
  setAvailable(names: readonly string[]): void;
}

export const useAlgorithmStore = create<AlgorithmStoreState>((set) => ({
  selectedName: null,
  availableNames: [],
  findings: [],
  setSelected: (selectedName) => set({ selectedName }),
  setFindings: (findings) => set({ findings }),
  setAvailable: (availableNames) => set({ availableNames }),
}));