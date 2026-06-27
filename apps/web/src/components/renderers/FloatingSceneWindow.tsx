import { useRef, useState, useCallback, useEffect } from "react";
import { SceneRendererHost } from "./SceneRendererHost";
import { FloatingPlaybackBar } from "../controls/FloatingPlaybackBar";
import "../../styles/FloatingSceneWindow.scss";

interface FloatingPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

const DEFAULT_POSITION: FloatingPosition = {
  x: 20,
  y: 20,
  width: 500,
  height: 600,
};

const STORAGE_KEY = "algoviz_floating_scene_position";

export function FloatingSceneWindow({ 
  outputLines = [], 
  sourceCode,
  children // For playback controls
}: { 
  outputLines?: string[]; 
  sourceCode?: string;
  children?: React.ReactNode;
}) {
  const [position, setPosition] = useState<FloatingPosition>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_POSITION;
    } catch {
      return DEFAULT_POSITION;
    }
  });

  const [isMinimized, setIsMinimized] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const windowRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0 });

  // Persist position to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(position));
  }, [position]);

  // ── Dragging ──────────────────────────────────────────────────────────
  const onHeaderMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return; // Ignore button clicks
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  }, [position]);

  useEffect(() => {
    if (!isDragging) return;

    const onMouseMove = (e: MouseEvent) => {
      setPosition((prev) => ({
        ...prev,
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y,
      }));
    };

    const stopDragging = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", stopDragging);
    
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", stopDragging);
    };
  }, [isDragging]);

  // ── Resizing ──────────────────────────────────────────────────────────
  const onResizeHandleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      width: position.width,
      height: position.height,
    };
  }, [position]);

  useEffect(() => {
    if (!isResizing) return;

    const onResizeMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStart.current.x;
      const deltaY = e.clientY - resizeStart.current.y;
      setPosition((prev) => ({
        ...prev,
        width: Math.max(300, resizeStart.current.width + deltaX),
        height: Math.max(200, resizeStart.current.height + deltaY),
      }));
    };

    const stopResizing = () => {
      setIsResizing(false);
    };

    window.addEventListener("mousemove", onResizeMove);
    window.addEventListener("mouseup", stopResizing);
    
    return () => {
      window.removeEventListener("mousemove", onResizeMove);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing]);

  return (
    <div
      ref={windowRef}
      className={`floating-scene-window${isMinimized ? " floating-scene-window--minimized" : ""}${isPinned ? " floating-scene-window--pinned" : ""}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${position.width}px`,
        height: isMinimized ? "auto" : `${position.height}px`,
      }}
    >
      {/* Header */}
      <div
        ref={headerRef}
        className="floating-scene-window__header"
        onMouseDown={onHeaderMouseDown}
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
      >
        <span className="floating-scene-window__title">Visualization</span>
        <div className="floating-scene-window__controls">
          <button
            className="floating-scene-window__btn"
            onClick={() => setIsPinned((p) => !p)}
            title={isPinned ? "Unpin" : "Pin"}
          >
            <span className="material-symbols-outlined">
              {isPinned ? "pin" : "pin_none"}
            </span>
          </button>
          <button
            className="floating-scene-window__btn"
            onClick={() => setIsMinimized((m) => !m)}
            title={isMinimized ? "Restore" : "Minimize"}
          >
            <span className="material-symbols-outlined">
              {isMinimized ? "unfold_more" : "unfold_less"}
            </span>
          </button>
        </div>
      </div>

      {/* Content */}
      {!isMinimized && (
        <div className="floating-scene-window__content" onMouseDown={(e) => e.stopPropagation()}>
          <SceneRendererHost outputLines={outputLines} sourceCode={sourceCode} />
          
          {/* Playback controls inside window */}
          {children && (
            <FloatingPlaybackBar>
              {children}
            </FloatingPlaybackBar>
          )}
        </div>
      )}

      {/* Resize handle */}
      {!isMinimized && (
        <div
          className="floating-scene-window__resize-handle"
          onMouseDown={onResizeHandleMouseDown}
          style={{ cursor: isResizing ? "nwse-resize" : "nwse-resize" }}
        />
      )}
    </div>
  );
}
