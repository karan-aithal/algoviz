import { LongestConsecutive } from "./hashset/longest-consecutive";
import { AlgorithmRunner } from "./runner/AlgorithmRunner";

const runner = new AlgorithmRunner();

function run(name: string, values: number[]) {
  const input = values.map((v, i) => ({ id: `n${i}`, value: v }));
  const steps = runner.run(new LongestConsecutive(), input);
  console.log(name, "->", steps[steps.length - 1].message, "| longest var:", steps[steps.length - 1].variables?.longest);
}

run("positive [100,4,200,1,3,2]", [100, 4, 200, 1, 3, 2]); // expect 4
run("negative [-1,-2,0,1,2,-3]", [-1, -2, 0, 1, 2, -3]); // expect 6
run("mixed [0,-1,1,-2,2]", [0, -1, 1, -2, 2]); // expect 5
run("dup [1,1,1,2]", [1, 1, 1, 2]); // expect 2
