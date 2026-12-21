import "../../styles/topbar_actions.scss";

interface TopBarActionsProps {
  onCompile?(): void;
  onRun?(): void;
  onDebug?(): void;
  onSearch?(): void;
  isCompiled?: boolean;
  compileStatus?: "idle" | "ok" | "error";
  /** Code is compiling or being traced */
  busy?: boolean;
}

export function TopBarActions({
  onCompile,
  onRun,
  onDebug,
  onSearch,
  isCompiled = false,
  compileStatus = "idle",
  busy = false,
}: TopBarActionsProps) {
  return (
    <div className="topbar-actions">
      {/* Status indicator */}
      {busy && (
        <span className="topbar-actions__status" role="status" title="Running your code">
          <span className="material-symbols-outlined">hourglass_empty</span>
        </span>
      )}
      {compileStatus === "ok" && (
        <span className="topbar-actions__status topbar-actions__status--ok" title="Compiled successfully">
          <span className="material-symbols-outlined">check_circle</span>
        </span>
      )}
      {compileStatus === "error" && (
        <span className="topbar-actions__status topbar-actions__status--error" title="Compile error">
          <span className="material-symbols-outlined">error</span>
        </span>
      )}

      {/* Compile button */}
      <button className="topbar-actions__btn topbar-actions__btn--compile" onClick={onCompile} title="Compile code (Ctrl+Shift+B)">
        <span className="material-symbols-outlined">build</span> Compile
      </button>

      {/* Run button — only active after successful compile */}
      <button
        className={`topbar-actions__btn topbar-actions__btn--primary${isCompiled ? "" : " topbar-actions__btn--disabled"}`}
        onClick={isCompiled ? onRun : undefined}
        title={isCompiled ? "Run visualization" : "Compile first to enable Run"}
      >
        <span className="material-symbols-outlined">play_arrow</span> Run
      </button>

      {/* Debug button */}
      <button className="topbar-actions__btn" onClick={onDebug} title="Compile and step through">
        <span className="material-symbols-outlined">bug_report</span> Debug
      </button>

      <div className="topbar-actions__divider" />

      <button className="topbar-actions__icon-btn" title="Search" onClick={onSearch}>
        <span className="material-symbols-outlined">search</span>
      </button>
    </div>
  );
}
