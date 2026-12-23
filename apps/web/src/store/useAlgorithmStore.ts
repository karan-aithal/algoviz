import { create } from "zustand";
import type { Guess } from "../services/trace/types";
import type { Finding } from "../services/trace/recognize";

interface AlgorithmStoreState {
  selectedName: string | null;
  availableNames: readonly string[];
  /** what the last run was recognised as */
  findings: readonly Finding[];
  /** a model's guess, only when no rule matched */
  guess: Guess | null;
  setSelected(name: string): void;
  setGuess(guess: Guess | null): void;
  setFindings(findings: readonly Finding[]): void;
  setAvailable(names: readonly string[]): void;
}

export const useAlgorithmStore = create<AlgorithmStoreState>((set) => ({
  selectedName: null,
  availableNames: [],
  findings: [],
  setSelected: (selectedName) => set({ selectedName }),
  // a new result makes an old guess wrong
  setFindings: (findings) => set({ findings, guess: null }),
  guess: null,
  setGuess: (guess) => set({ guess }),
  setAvailable: (availableNames) => set({ availableNames }),
}));