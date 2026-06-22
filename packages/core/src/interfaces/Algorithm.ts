import { Step } from "../models/Step";

export interface Algorithm<TInput> {

    readonly id: string;

    readonly name: string;

    generate(input: TInput): Step[];
}