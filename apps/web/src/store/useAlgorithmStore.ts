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
  /** a model's guess, only when no rule named the main technique */
  guess: Guess | null;
  /** the model has been asked and has not answered yet */
  asking: boolean;
  setSelected(name: string): void;
  setGuess(guess: Guess | null): void;
  setFindings(findings: readonly Finding[], uses?: readonly string[], asking?: boolean): void;
  setAvailable(names: readonly string[]): void;
}

export const useAlgorithmStore = create<AlgorithmStoreState>((set) => ({
  selectedName: null,
  availableNames: [],
  findings: [],
  setSelected: (selectedName) => set({ selectedName }),
  // a new result makes an old guess wrong
  uses: [],
  setFindings: (findings, uses = [], asking = false) => set({ findings, uses, asking, guess: null }),
  guess: null,
  asking: false,
  // an answer nobody waits for any more belongs to another file
  setGuess: (guess) => set((s) => (s.asking ? { guess, asking: false } : s)),
  setAvailable: (availableNames) => set({ availableNames }),
}));