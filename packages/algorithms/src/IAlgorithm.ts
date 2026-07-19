import type { Entry } from "@algoviz/core/models/Entry";
import type { RuntimeOperation } from "@algoviz/core/runtime/operations/RuntimeOperation";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { Pointer } from "@algoviz/core/models/Pointer";

export interface EmitOptions {
  readonly pointers?: readonly Pointer[];
  readonly message?: string;
}

export interface AlgorithmRunContext {
  emit(op: RuntimeOperation, line: number, opts?: EmitOptions): void;
  pushFrame(functionName: string): string;
  popFrame(): void;
  setVar(name: string, value: unknown): void;
}
 
export interface IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor;
  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void;
}
 