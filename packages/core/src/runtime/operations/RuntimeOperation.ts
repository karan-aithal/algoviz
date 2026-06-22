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

export type RuntimeOperation = CompareOp | SwapOp | InsertOp | DeleteOp;