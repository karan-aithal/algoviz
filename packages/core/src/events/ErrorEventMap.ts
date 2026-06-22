export interface ErrorEventMap {
  "error:occurred": { message: string; code: string };
  "error:aborted": { reason: string };
}