import "../../styles/topbar_actions.scss";

interface TopBarActionsProps {
  inputArrayRaw?: string;
  onInputArrayChange?(val: string): void;
  onBuild?(): void;
  onDebug?(): void;
  compileStatus?: "idle" | "ok" | "error";
}

export function TopBarActions({
  inputArrayRaw = "",
  onInputArrayChange,
  onBuild,
  onDebug,
  compileStatus = "idle",
}: TopBarActionsProps) {
  return (
    <div className="topbar-actions">
      {/* Array input */}
      <div className="topbar-actions__array-input" title="Input array (comma-separated integers)">
        <span className="material-symbols-outlined topbar-actions__array-icon">data_array</span>
        <input
          className="topbar-actions__array-field"
          value={inputArrayRaw}
          onChange={(e) => onInputArrayChange?.(e.target.value)}
          placeholder="4, 2, 7, 1"
          spellCheck={false}
        />
      </div>

      <div className="topbar-actions__divider" />

      {/* Status indicator */}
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

      <button className="topbar-actions__btn topbar-actions__btn--primary" onClick={onBuild} title="Compile and run (Ctrl+Enter)">
        <span className="material-symbols-outlined">play_arrow</span> Build
      </button>
      <button className="topbar-actions__btn" onClick={onDebug} title="Compile and debug step-by-step">
        <span className="material-symbols-outlined">bug_report</span> Debug
      </button>

      <div className="topbar-actions__divider" />

      <button className="topbar-actions__icon-btn" title="Search">
        <span className="material-symbols-outlined">search</span>
      </button>
      <button className="topbar-actions__icon-btn" title="Theme">
        <span className="material-symbols-outlined">contrast</span>
      </button>
    </div>
  );
}
