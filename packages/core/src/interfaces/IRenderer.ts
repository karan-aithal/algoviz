import { Step } from "../models/Step";

export interface IRenderer {

    render(step: Step): void;
}