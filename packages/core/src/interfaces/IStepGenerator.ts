
import { Step } from "../models/Step";

export interface IStepGenerator<TInput> {
    generate(input: TInput): Step[];
}