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