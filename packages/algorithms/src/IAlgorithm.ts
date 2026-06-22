import type { Entry } from "@algoviz/core/models/Entry";
import type { RuntimeOperation } from "@algoviz/core/runtime/operations/RuntimeOperation";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";

export interface AlgorithmRunContext {
  emit(op: RuntimeOperation, line: number): void;
  pushFrame(functionName: string): string;
  popFrame(): void;
  setVar(name: string, value: unknown): void;
}
 
export interface IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor;
  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void;
}
 