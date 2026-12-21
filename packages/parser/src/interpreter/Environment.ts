import type { RuntimeValue } from "./Value";

/** Expands a non-scalar value (array, matrix, map, ...) into plain display data.
 *  Returns undefined to omit the variable. The interpreter owns this because
 *  only it can reach the heap/hashmap storage the refs point into. */
export type ValueResolver = (val: RuntimeValue) => unknown;

export class Environment {
  private scopes: Map<string, RuntimeValue>[] = [new Map()];

  push(): void { this.scopes.push(new Map()); }
  pop(): void  { if (this.scopes.length > 1) this.scopes.pop(); }

  define(name: string, value: RuntimeValue): void {
    this.scopes[this.scopes.length - 1].set(name, value);
  }

  get(name: string): RuntimeValue | undefined {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const v = this.scopes[i].get(name);
      if (v !== undefined) return v;
    }
    return undefined;
  }

  set(name: string, value: RuntimeValue): boolean {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      if (this.scopes[i].has(name)) {
        this.scopes[i].set(name, value);
        return true;
      }
    }
    // Define in current scope if not found
    this.define(name, value);
    return false;
  }

  /** Collect all variables for the Variables panel. Scalars always; arrays,
   *  matrices and maps only when a `resolve` is supplied to expand them. */
  snapshot(resolve?: ValueResolver): Record<string, unknown> {
    return this.snapshotRange(0, this.scopes.length, resolve);
  }

  /** Number of scopes currently on the stack (base scope + each push()). */
  scopeDepth(): number {
    return this.scopes.length;
  }

  /** Variables from scopes [start, end) — used to isolate a single call
   *  frame's own locals (its param scope plus any nested block scopes) from
   *  the frames above/below it, which stay on the stack while it's suspended. */
  snapshotRange(start: number, end: number, resolve?: ValueResolver): Record<string, unknown> {
    const vars: Record<string, unknown> = {};
    for (let i = Math.max(0, start); i < Math.min(end, this.scopes.length); i++) {
      for (const [name, val] of this.scopes[i]) {
        if (val.type === "int" || val.type === "bool" || val.type === "str") {
          vars[name] = val.v;
        } else if (val.type === "iter") {
          if (Number.isFinite(val.key)) vars[name] = val.key; // hide end()
        } else if (resolve) {
          const expanded = resolve(val);
          if (expanded !== undefined) vars[name] = expanded;
        }
      }
    }
    return vars;
  }
}
