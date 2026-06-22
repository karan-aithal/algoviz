
import { BubbleSort } from "@algoviz/algorithms/array/bubble-sort/BubbleSort";

import { AlgorithmRunner } from "@algoviz/algorithms/runner/AlgorithmRunner";
import { SceneBuilder } from "@algoviz/scene/builders/SceneBuilder";
import { SvgRenderer } from "@algoviz/renderer/svg/SvgRenderer";
import { Entry } from "@algoviz/core/";

const initial: Entry<number>[] = [5, 3, 4, 1].map((v, i) => ({ id: `n${i}`, value: v }));
const steps = new AlgorithmRunner().run(new BubbleSort(), initial);

const sceneBuilder = new SceneBuilder();
const renderer = new SvgRenderer();

const swapStep = steps.find((s) => s.action.type === "Swap")!;
const scene = sceneBuilder.build(swapStep);
console.log(renderer.render(scene));