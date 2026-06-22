import type { Id } from "@algoviz/shared";

export interface CallFrame {
  readonly frameId: Id;
  readonly functionName: string;
  readonly depth: number;
}

export class CallStack {
  private frames: CallFrame[] = [];
  private counter = 0;

  push(functionName: string): CallFrame {
    const frame: CallFrame = {
      frameId: `frame_${this.counter++}`,
      functionName,
      depth: this.frames.length,
    };
    this.frames.push(frame);
    return frame;
  }

  pop(): CallFrame | undefined {
    return this.frames.pop();
  }

  current(): CallFrame | undefined {
    return this.frames[this.frames.length - 1];
  }

  depth(): number {
    return this.frames.length;
  }

  snapshot(): readonly CallFrame[] {
    return [...this.frames];
  }
}