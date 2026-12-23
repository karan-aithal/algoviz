import { create } from "zustand";
import type { Guess } from "../services/trace/types";
import type { Finding } from "../services/trace/recognize";

interface AlgorithmStoreState {
  selectedName: string | null;
  availableNames: readonly string[];
  /** what the last run was recognised as */
  findings: readonly Finding[];
  /** data structures the run used */
  uses: readonly string[];
  /** a model's guess, only when no rule matched */
  guess: Guess | null;
  setSelected(name: string): void;
  setGuess(guess: Guess | null): void;
  setFindings(findings: readonly Finding[], uses?: readonly string[]): void;
  setAvailable(names: readonly string[]): void;
}

export const useAlgorithmStore = create<AlgorithmStoreState>((set) => ({
  selectedName: null,
  availableNames: [],
  findings: [],
  setSelected: (selectedName) => set({ selectedName }),
  // a new result makes an old guess wrong
  uses: [],
  setFindings: (findings, uses = []) => set({ findings, uses, guess: null }),
  guess: null,
  setGuess: (guess) => set({ guess }),
  setAvailable: (availableNames) => set({ availableNames }),
}));