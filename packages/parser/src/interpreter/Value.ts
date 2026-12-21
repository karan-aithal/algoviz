// Runtime values for the C++ interpreter

export type RuntimeValue =
  | IntValue
  | BoolValue
  | StringValue
  | CharValue
  | ArrayRef
  | MatrixRef
  | MapRef
  | PointerValue
  | IterValue
  | VoidValue;

export interface IntValue     { type: "int";     v: number; }
export interface BoolValue    { type: "bool";    v: boolean; }
export interface StringValue  { type: "str";     v: string; }
export interface CharValue    { type: "char";    v: number; } // char code
export interface VoidValue    { type: "void"; }
export interface ArrayRef    { type: "array";   heapId: string; }
export interface MatrixRef  { type: "matrix";  matrixId: string; rowHeapIds: string[]; }
export interface MapRef      { type: "map";     mapId: string; isSet?: boolean; }
export interface PointerValue { type: "pointer"; heapId: string; index: number; }

/** set/map iterator: holds the key it points at (not a position, so it survives
 *  inserts and erases). end() is Infinity. */
export interface IterValue { type: "iter"; mapId: string; key: number; }

export function intVal(v: number):   IntValue   { return { type: "int",  v: Math.trunc(v) }; }
export function boolVal(v: boolean): BoolValue  { return { type: "bool", v }; }
export function strVal(v: string):   StringValue { return { type: "str", v }; }
export function charVal(code: number): CharValue { return { type: "char", v: code }; }
export const VOID: VoidValue = { type: "void" };

export function toNumber(val: RuntimeValue): number {
  if (val.type === "int")  return val.v;
  if (val.type === "char") return val.v;
  if (val.type === "iter") return val.key;
  if (val.type === "bool") return val.v ? 1 : 0;
  if (val.type === "str")  return parseFloat(val.v) || 0;
  return 0;
}

export function toBool(val: RuntimeValue): boolean {
  if (val.type === "int")  return val.v !== 0;
  if (val.type === "char") return val.v !== 0;
  if (val.type === "bool") return val.v;
  if (val.type === "str")  return val.v.length > 0;
  if (val.type === "pointer") return val.index >= 0;
  return false;
}

export function toDisplay(val: RuntimeValue): unknown {
  if (val.type === "int")  return val.v;
  if (val.type === "char") return String.fromCharCode(val.v);
  if (val.type === "bool") return val.v;
  if (val.type === "str")  return val.v;
  if (val.type === "array") return `arr[${val.heapId}]`;
  if (val.type === "pointer") return `ptr→[${val.index}]`;
  return undefined;
}
