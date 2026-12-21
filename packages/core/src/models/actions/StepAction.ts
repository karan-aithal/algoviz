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

export interface SetAction {
  readonly type: "Set";
  readonly id: string;
  readonly value: unknown;
}

export type StepAction =
  | CompareAction
  | SwapAction
  | SetAction
  | InsertAction
  | DeleteAction
  | ErrorOccurredAction;