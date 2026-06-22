import { Id } from "@algoviz/shared";

export class VariableStore {
  private scopes = new Map<Id, Map<string, unknown>>();
 
  ensureScope(frameId: Id): void {
    if (!this.scopes.has(frameId)) this.scopes.set(frameId, new Map());
  }
 
  set(frameId: Id, name: string, value: unknown): void {
    this.ensureScope(frameId);
    this.scopes.get(frameId)!.set(name, value);
  }
 
  get(frameId: Id, name: string): unknown {
    return this.scopes.get(frameId)?.get(name);
  }
 
  dropScope(frameId: Id): void {
    this.scopes.delete(frameId);
  }
 
  snapshotFrame(frameId: Id): Readonly<Record<string, unknown>> {
    const scope = this.scopes.get(frameId);
    return scope ? Object.fromEntries(scope) : {};
  }
}
 