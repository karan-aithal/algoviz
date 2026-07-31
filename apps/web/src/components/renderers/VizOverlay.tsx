import { useCallback, useEffect, useRef, useState } from "react";
import { useUiStore } from "../../store/useUiStore";
import "../../styles/VizOverlay.scss";

/** Freehand annotation canvas + scratch notepad layered over the visualizer.
 *  Neither feeds back into the run, but both are view-state worth keeping:
 *  they live in useUiStore and travel with a saved workspace. */
export function VizOverlay() {
  const [annotating, setAnnotating] = useState(false);
  const [notepad, setNotepad] = useState(false);
  const note = useUiStore((s) => s.notepad);
  const annotation = useUiStore((s) => s.annotation);
  const setUi = useUiStore((s) => s.set);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The data URL this component last wrote, so a store round-trip of our own
  // strokes doesn't retrigger a redraw (and clobber an in-flight one).
  const selfWritten = useRef<string | null>(null);

  const paint = useCallback((dataUrl: string | null) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!dataUrl) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = dataUrl;
  }, []);

  // Keep the backing store in sync with the element's rendered size, otherwise
  // strokes land offset from the cursor once the panel is resized.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      const { width, height } = canvas.getBoundingClientRect();
      const image = canvas.width > 0 ? canvas.toDataURL() : null;
      canvas.width = width;
      canvas.height = height;
      // A fresh canvas (width was 0) has nothing to preserve — restore whatever
      // the workspace shipped with instead.
      paint(image ?? useUiStore.getState().annotation);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [paint]);

  // Repaint when the annotation arrives from elsewhere (workspace load).
  useEffect(() => {
    if (annotation === selfWritten.current) return;
    selfWritten.current = annotation;
    paint(annotation);
  }, [annotation, paint]);

  const commitAnnotation = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.width === 0) return;
    const url = canvas.toDataURL();
    selfWritten.current = url;
    setUi("annotation", url);
  }, [setUi]);

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const to = (ev: PointerEvent | React.PointerEvent) =>
      [ev.clientX - rect.left, ev.clientY - rect.top] as const;

    canvas.setPointerCapture(e.pointerId);
    ctx.strokeStyle = "#f5a623";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(...to(e));

    const move = (ev: PointerEvent) => { ctx.lineTo(...to(ev)); ctx.stroke(); };
    const up = () => {
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      commitAnnotation();
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    selfWritten.current = null;
    setUi("annotation", null);
  };

  return (
    <div className="viz-overlay">
      <canvas
        ref={canvasRef}
        className="viz-overlay__canvas"
        style={{ pointerEvents: annotating ? "auto" : "none", cursor: annotating ? "crosshair" : "default" }}
        onPointerDown={annotating ? draw : undefined}
      />

      <div className="viz-overlay__tools">
        <button
          title="Annotate"
          className={`viz-overlay__tool${annotating ? " viz-overlay__tool--active" : ""}`}
          onClick={() => setAnnotating((v) => !v)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </button>

        {annotating && (
          <button title="Clear annotations" className="viz-overlay__tool" onClick={clear}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
            </svg>
          </button>
        )}

        <button
          title="Open notepad"
          className={`viz-overlay__tool${notepad ? " viz-overlay__tool--active" : ""}`}
          onClick={() => setNotepad((v) => !v)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="13" y2="17" />
          </svg>
        </button>
      </div>

      {notepad && (
        <div className="viz-overlay__notepad">
          <div className="viz-overlay__notepad-head">
            <span>Notepad</span>
            <button onClick={() => setNotepad(false)} title="Close">×</button>
          </div>
          <textarea
            className="viz-overlay__notepad-body"
            value={note}
            onChange={(e) => setUi("notepad", e.target.value)}
            placeholder="scratch notes…"
            spellCheck={false}
          />
        </div>
      )}
    </div>
  );
}
