// Runtime values for the C++ interpreter

export type RuntimeValue =
  | IntValue
  | BoolValue
  | ArrayRef
  | MapRef
  | PointerValue
  | VoidValue;

export interface IntValue    { type: "int";     v: number; }
export interface BoolValue   { type: "bool";    v: boolean; }
export interface VoidValue   { type: "void"; }
export interface ArrayRef    { type: "array";   heapId: string; }
export interface MapRef      { type: "map";     mapId: string; }
export interface PointerValue { type: "pointer"; heapId: string; index: number; }

export function intVal(v: number):   IntValue   { return { type: "int",  v: Math.trunc(v) }; }
export function boolVal(v: boolean): BoolValue  { return { type: "bool", v }; }
export const VOID: VoidValue = { type: "void" };

export function toNumber(val: RuntimeValue): number {
  if (val.type === "int")  return val.v;
  if (val.type === "bool") return val.v ? 1 : 0;
  return 0;
}

export function toBool(val: RuntimeValue): boolean {
  if (val.type === "int")  return val.v !== 0;
  if (val.type === "bool") return val.v;
  if (val.type === "pointer") return val.index >= 0;
  return false;
}

export function toDisplay(val: RuntimeValue): unknown {
  if (val.type === "int")  return val.v;
  if (val.type === "bool") return val.v;
  if (val.type === "array") return `arr[${val.heapId}]`;
  if (val.type === "pointer") return `ptr→[${val.index}]`;
  return undefined;
}
