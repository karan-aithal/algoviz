import { IAlgorithmDescriptor } from "./IAlgorithmDescriptor";

export interface IPlugin {
  readonly id: string;
  readonly version: string;
  register(ctx: IPluginContext): void;
}

export interface IPluginContext {
  registerAlgorithm(descriptor: IAlgorithmDescriptor, factory: () => unknown): void;
  registerRuntimeCollection(dsType: string, factory: () => unknown): void;
}