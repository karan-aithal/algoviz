import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Drag-to-resize a single numeric value (px width or 0..1 ratio).
 * Pass `invert: true` when dragging right should shrink the value (e.g. a
 * divider that grows the panel to its left).
 * `onCommit` fires once on pointer-up — use it to write the final size to a
 * store without making every intermediate drag frame a store update.
 */
export function useResizable(
  initial: number,
  opts: { min: number; max: number; invert?: boolean; axis?: "x" | "y"; onCommit?: (value: number) => void }
) {
  const [value, setValue] = useState(initial);
  const dragState = useRef<{ start: number; startValue: number } | null>(null);
  const dragging = useRef(false);
  const latest = useRef(initial);

  // `initial` is the store value; adopt it when it changes underneath us (a
  // workspace load), but never mid-drag or we'd fight the pointer.
  useEffect(() => {
    if (!dragging.current) setValue(initial);
  }, [initial]);

  // Keep the latest callback without re-binding pointer handlers each render.
  const onCommitRef = useRef(opts.onCommit);
  useEffect(() => { onCommitRef.current = opts.onCommit; });

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragState.current) return;
      const pos = opts.axis === "y" ? e.clientY : e.clientX;
      const delta = pos - dragState.current.start;
      if (Math.abs(delta) < 3) return; // dead zone — ignore hand jitter on a plain click
      const signed = opts.invert ? -delta : delta;
      const next = Math.min(opts.max, Math.max(opts.min, dragState.current.startValue + signed));
      latest.current = next;
      setValue(next);
    },
    [opts.min, opts.max, opts.invert, opts.axis]
  );

  const onPointerUp = useCallback(() => {
    dragState.current = null;
    dragging.current = false;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    onCommitRef.current?.(latest.current);
  }, [onPointerMove]);

  const startDrag = useCallback(
    (e: React.PointerEvent, measuredValue?: number) => {
      const startValue = measuredValue ?? value;
      dragState.current = { start: opts.axis === "y" ? e.clientY : e.clientX, startValue };
      dragging.current = true;
      latest.current = startValue;
      setValue(startValue);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
    },
    [value, opts.axis, onPointerMove, onPointerUp]
  );

  return { value, startDrag };
}
