import { useCallback, useRef, useState } from "react";

/**
 * Drag-to-resize a single numeric value (px width or 0..1 ratio).
 * Pass `invert: true` when dragging right should shrink the value (e.g. a
 * divider that grows the panel to its left).
 */
export function useResizable(initial: number, opts: { min: number; max: number; invert?: boolean; axis?: "x" | "y" }) {
  const [value, setValue] = useState(initial);
  const dragState = useRef<{ start: number; startValue: number } | null>(null);

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragState.current) return;
      const pos = opts.axis === "y" ? e.clientY : e.clientX;
      const delta = pos - dragState.current.start;
      if (Math.abs(delta) < 3) return; // dead zone — ignore hand jitter on a plain click
      const signed = opts.invert ? -delta : delta;
      const next = Math.min(opts.max, Math.max(opts.min, dragState.current.startValue + signed));
      setValue(next);
    },
    [opts.min, opts.max, opts.invert, opts.axis]
  );

  const onPointerUp = useCallback(() => {
    dragState.current = null;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  }, [onPointerMove]);

  const startDrag = useCallback(
    (e: React.PointerEvent, measuredValue?: number) => {
      const startValue = measuredValue ?? value;
      dragState.current = { start: opts.axis === "y" ? e.clientY : e.clientX, startValue };
      setValue(startValue);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
    },
    [value, opts.axis, onPointerMove, onPointerUp]
  );

  return { value, startDrag };
}
