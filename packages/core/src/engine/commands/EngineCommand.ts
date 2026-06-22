// import { Step } from "../../models/Step";

// export type EngineCommand =
//     | { type: "LOAD"; steps: Step[] }
//     | { type: "PLAY" }
//     | { type: "PAUSE" }
//     | { type: "STOP" }
//     | { type: "NEXT" }
//     | { type: "PREV" }
//     | { type: "SEEK"; index: number }
//     | { type: "SET_SPEED"; speed: number };

export interface PlayCommand { readonly type: "Play"; }
export interface PauseCommand { readonly type: "Pause"; }
export interface StepForwardCommand { readonly type: "StepForward"; }
export interface StepBackwardCommand { readonly type: "StepBackward"; }
export interface ScrubCommand { readonly type: "Scrub"; readonly index: number; }
export interface SetSpeedCommand { readonly type: "SetSpeed"; readonly speed: number; }

export type EngineCommand =
  | PlayCommand
  | PauseCommand
  | StepForwardCommand
  | StepBackwardCommand
  | ScrubCommand
  | SetSpeedCommand;