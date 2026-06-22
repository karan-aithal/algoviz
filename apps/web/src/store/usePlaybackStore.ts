import { create } from "zustand";
import type { Step } from "@algoviz/core/models/Step";

interface PlaybackStoreState {
  steps: readonly Step[];
  currentIndex: number;
  status: "idle" | "playing" | "paused" | "complete";
  speed: number;
  setSteps(steps: readonly Step[]): void;
  setIndex(index: number): void;
  setStatus(status: PlaybackStoreState["status"]): void;
  setSpeed(speed: number): void;
}

export const usePlaybackStore = create<PlaybackStoreState>((set) => ({
  steps: [],
  currentIndex: 0,
  status: "idle",
  speed: 1,
  setSteps: (steps) => set({ steps, currentIndex: 0, status: "idle" }),
  setIndex: (currentIndex) => set({ currentIndex }),
  setStatus: (status) => set({ status }),
  setSpeed: (speed) => set({ speed }),
}));