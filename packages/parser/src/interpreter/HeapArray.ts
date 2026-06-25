/** A heap-allocated array tracked by the interpreter.
 *  `entryIds[i]` is the @algoviz/core Entry ID at logical position i.
 *  `values[i]`   is the numeric value at logical position i.
 *  These move together on swap operations.
 */
export interface HeapArray {
  entryIds: string[];  // parallel to values
  values:   number[];
}

export class Heap {
  private arrays = new Map<string, HeapArray>();

  allocate(id: string, values: number[], entryIds: string[]): void {
    this.arrays.set(id, { entryIds: [...entryIds], values: [...values] });
  }

  has(id: string): boolean { return this.arrays.has(id); }

  get(id: string): HeapArray {
    const a = this.arrays.get(id);
    if (!a) throw new Error(`Heap: array '${id}' not found`);
    return a;
  }

  getElement(id: string, index: number): { value: number; entryId: string } {
    const a = this.get(id);
    if (index < 0 || index >= a.values.length) throw new Error(`Heap: index ${index} out of bounds for array '${id}' (size ${a.values.length})`);
    return { value: a.values[index], entryId: a.entryIds[index] };
  }

  setElement(id: string, index: number, value: number, newEntryId?: string): void {
    const a = this.get(id);
    if (index < 0 || index >= a.values.length) throw new Error(`Heap: index ${index} out of bounds for array '${id}'`);
    a.values[index] = value;
    if (newEntryId !== undefined) a.entryIds[index] = newEntryId;
  }

  /** Swap two positions in the heap array — also swap entryIds */
  swap(id: string, i: number, j: number): void {
    const a = this.get(id);
    [a.values[i], a.values[j]]   = [a.values[j], a.values[i]];
    [a.entryIds[i], a.entryIds[j]] = [a.entryIds[j], a.entryIds[i]];
  }

  size(id: string): number { return this.get(id).values.length; }

  all(): Map<string, HeapArray> { return this.arrays; }
}
