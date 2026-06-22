import { BubbleSort } from "@algoviz/algorithms/array/bubble-sort/BubbleSort";
import { AlgorithmRunner } from "@algoviz/algorithms/runner/AlgorithmRunner";
import { ExecutionEngine } from "@algoviz/core/engine/services/ExecutionEngine";
import { engineEventBus } from "@algoviz/core/events/EngineEventBus";
import { Entry } from "@algoviz/core/models/Entry";

const initial: Entry<number>[] = [5, 3, 4, 1].map((v, i) => ({ id: `n${i}`, value: v }));

const runner = new AlgorithmRunner();
const steps = runner.run(new BubbleSort(), initial);

console.log("step count:", steps.length);
console.log("first step:", JSON.stringify(steps[0]));
console.log("last step:", JSON.stringify(steps[steps.length - 1]));

let finalSwapStep = steps.filter((s) => s.action.type === "Swap").pop();
console.log("last swap step stats:", finalSwapStep?.runningStats);

engineEventBus.subscribe("engine:stepChanged", ({ step, index }) => {
  if (step.isBreakpoint) console.log("breakpoint at", index);
});

const engine = new ExecutionEngine(steps, engineEventBus);
engine.dispatch({ type: "StepForward" });
engine.dispatch({ type: "StepForward" });
console.log("engine state after 2 steps:", engine.getState());