import { create } from "zustand";
import type { Step } from "@algoviz/core/models/Step";

interface PlaybackStoreState {
  steps: readonly Step[];
  currentIndex: number;
  status: "idle" | "playing" | "paused" | "complete";
  speed: number;
  primaryArrayName: string;
  outputLines: readonly string[];
  setSteps(steps: readonly Step[], arrayName?: string, outputLines?: readonly string[]): void;
  setIndex(index: number): void;
  setStatus(status: PlaybackStoreState["status"]): void;
  setSpeed(speed: number): void;
}

export const usePlaybackStore = create<PlaybackStoreState>((set) => ({
  steps: [],
  currentIndex: 0,
  status: "idle",
  speed: 1,
  primaryArrayName: "array",
  outputLines: [],
  setSteps: (steps, arrayName, outputLines) => set({ steps, currentIndex: 0, status: "idle", primaryArrayName: arrayName ?? "array", outputLines: outputLines ?? [] }),
  setIndex: (currentIndex) => set({ currentIndex }),
  setStatus: (status) => set({ status }),
  setSpeed: (speed) => set({ speed }),
}));