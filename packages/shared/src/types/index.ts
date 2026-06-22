export type Id = string;
export type Nullable<T> = T | null;
export type Dictionary<T> = Record<string, T>;
export type DeepReadonly<T> = T extends object
  ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;