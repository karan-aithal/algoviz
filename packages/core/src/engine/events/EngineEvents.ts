import type { Step } from "../../models/Step";
import type { PlaybackState } from "../state/PlaybackState";

export interface EngineEvents {

    onStepChanged?(
        step: Step,
        index: number
    ): void;

    onStateChanged?(
        state: PlaybackState
    ): void;

    onFinished?(): void;
}