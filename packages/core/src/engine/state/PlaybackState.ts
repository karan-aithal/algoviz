
export type PlaybackStatus = "idle" | "playing" | "paused" | "complete";

export interface PlaybackState {
  status: PlaybackStatus;
  currentIndex: number;
  speed: number;
}

export function createInitialPlaybackState(): PlaybackState {
  return { status: "idle", currentIndex: 0, speed: 1 };
}