import { create } from "zustand";

interface AlgorithmStoreState {
  selectedName: string | null;
  availableNames: readonly string[];
  setSelected(name: string): void;
  setAvailable(names: readonly string[]): void;
}

export const useAlgorithmStore = create<AlgorithmStoreState>((set) => ({
  selectedName: null,
  availableNames: [],
  setSelected: (selectedName) => set({ selectedName }),
  setAvailable: (availableNames) => set({ availableNames }),
}));