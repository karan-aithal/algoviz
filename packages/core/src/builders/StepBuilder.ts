import { Step } from "../models/Step";
import { Snapshot } from "../models/snapshots/Snapshot";
import { Pointer } from "../models/Pointer";
import { Highlight } from "../models/Highlight";
import { StepAction } from "../models/actions/StepAction";

export class StepBuilder {

    private steps: Step[] = [];
    private nextId = 0;

    private add(
        action: StepAction,
        snapshot: Snapshot,
        pointers: Pointer[] = [],
        highlights: Highlight[] = [],
        message?: string,
        lineRef?: number
    ): void {

        this.steps.push({
            stepId: this.nextId++,
            action,
            snapshot,
            pointers,
            highlights,
            message,
            lineRef
        });
    }

    getSteps(): Step[] {
        return this.steps;
    }
}

initialize(
    snapshot: Snapshot,
    message?: string
): void {

    this.add(
        StepAction.INITIALIZE,
        snapshot,
        [],
        [],
        message
    );
}

compare(
    snapshot: Snapshot,
    pointers: Pointer[],
    highlights: Highlight[],
    message?: string
): void {

    this.add(
        StepAction.COMPARE,
        snapshot,
        pointers,
        highlights,
        message
    );
}

swap(
    snapshot: Snapshot,
    pointers: Pointer[],
    highlights: Highlight[],
    message?: string
): void {

    this.add(
        StepAction.SWAP,
        snapshot,
        pointers,
        highlights,
        message
    );
}

swap(
    snapshot: Snapshot,
    pointers: Pointer[],
    highlights: Highlight[],
    message?: string
): void {

    this.add(
        StepAction.SWAP,
        snapshot,
        pointers,
        highlights,
        message
    );
}

complete(
    snapshot: Snapshot,
    message?: string
): void {

    this.add(
        StepAction.COMPLETE,
        snapshot,
        [],
        [],
        message
    );
}