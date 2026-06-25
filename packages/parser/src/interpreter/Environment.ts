import type { RuntimeValue } from "./Value";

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

  /** Collect all scalar (non-array) variables for the Variables panel */
  snapshot(): Record<string, unknown> {
    const vars: Record<string, unknown> = {};
    for (const scope of this.scopes) {
      for (const [name, val] of scope) {
        if (val.type === "int" || val.type === "bool") {
          vars[name] = val.type === "int" ? val.v : val.v;
        }
      }
    }
    return vars;
  }
}
