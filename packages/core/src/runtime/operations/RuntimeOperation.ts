export interface CompareOp {
  readonly type: "Compare";
  readonly aId: string;
  readonly bId: string;
}

export interface SwapOp {
  readonly type: "Swap";
  readonly aId: string;
  readonly bId: string;
}

/** Overwrite one entry's value; the entry keeps its id and position. */
export interface SetOp {
  readonly type: "Set";
  readonly id: string;
  readonly value: unknown;
}

export interface InsertOp {
  readonly type: "Insert";
  readonly id: string;
  readonly value: unknown;
  readonly atIndex?: number;
}

export interface DeleteOp {
  readonly type: "Delete";
  readonly id: string;
}

export type RuntimeOperation = CompareOp | SwapOp | SetOp | InsertOp | DeleteOp;