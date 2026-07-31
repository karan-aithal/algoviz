export interface CompareAction {
  readonly type: "Compare";
  readonly a: string;
  readonly b: string;
}

export interface SwapAction {
  readonly type: "Swap";
  readonly a: string;
  readonly b: string;
}

export interface InsertAction {
  readonly type: "Insert";
  readonly id: string;
  readonly value: unknown;
}

export interface DeleteAction {
  readonly type: "Delete";
  readonly id: string;
}

export interface ErrorOccurredAction {
  readonly type: "ErrorOccurred";
  readonly message: string;
  readonly code: string;
}

export type StepAction =
  | CompareAction
  | SwapAction
  | InsertAction
  | DeleteAction
  | ErrorOccurredAction;