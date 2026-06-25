import type { CompileError } from "../../services/CppCompilerService";
import "../../styles/ErrorPanel.scss";

interface ErrorPanelProps {
  errors: CompileError[];
  onJumpToLine?(line: number): void;
}

export function ErrorPanel({ errors, onJumpToLine }: ErrorPanelProps) {
  if (errors.length === 0) {
    return (
      <div className="error-panel error-panel--empty">
        <span className="material-symbols-outlined">check_circle</span>
        No problems
      </div>
    );
  }

  return (
    <div className="error-panel">
      <div className="error-panel__summary">
        {errors.filter((e) => e.severity === "error").length > 0 && (
          <span className="error-panel__count error-panel__count--error">
            <span className="material-symbols-outlined">error</span>
            {errors.filter((e) => e.severity === "error").length} error
            {errors.filter((e) => e.severity === "error").length !== 1 ? "s" : ""}
          </span>
        )}
        {errors.filter((e) => e.severity === "warning").length > 0 && (
          <span className="error-panel__count error-panel__count--warning">
            <span className="material-symbols-outlined">warning</span>
            {errors.filter((e) => e.severity === "warning").length} warning
            {errors.filter((e) => e.severity === "warning").length !== 1 ? "s" : ""}
          </span>
        )}
      </div>
      <div className="error-panel__list">
        {errors.map((err, i) => (
          <div
            key={i}
            className={`error-panel__row error-panel__row--${err.severity}`}
            onClick={() => onJumpToLine?.(err.line)}
            title={`Line ${err.line}: ${err.message}`}
          >
            <span className={`material-symbols-outlined error-panel__icon error-panel__icon--${err.severity}`}>
              {err.severity === "error" ? "error" : "warning"}
            </span>
            <span className="error-panel__message">{err.message}</span>
            <span className="error-panel__loc">
              Ln {err.line}, Col {err.col}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
