import type { DetectedInput } from "../../services/CppCompilerService";
import "../../styles/topbar_actions.scss";

interface TopBarActionsProps {
  inputArrayRaw?: string;
  onInputArrayChange?(val: string): void;
  onBuild?(): void;
  onDebug?(): void;
  compileStatus?: "idle" | "ok" | "error";
  detectedInputs?: DetectedInput[];
  inputOverrides?: Record<string, number[]>;
  onOverrideChange?(name: string, values: number[]): void;
}

export function TopBarActions({
  inputArrayRaw = "",
  onInputArrayChange,
  onBuild,
  onDebug,
  compileStatus = "idle",
  detectedInputs = [],
  inputOverrides = {},
  onOverrideChange,
}: TopBarActionsProps) {
  const hasDetected = detectedInputs.length > 0;

  return (
    <div className="topbar-actions">
      {/* If detected inputs are available, show them; otherwise show generic array input */}
      {hasDetected ? (
        <div className="topbar-actions__detected-inputs">
          {detectedInputs.map((di) => {
            const current = inputOverrides[di.name] ?? di.values;
            const displayVal = current.join(", ");
            return (
              <div key={di.name} className="topbar-actions__detected-input" title={`${di.kind === "array" ? "Array" : "Variable"}: ${di.name}`}>
                <span className="topbar-actions__detected-label">
                  <span className="material-symbols-outlined topbar-actions__array-icon">
                    {di.kind === "array" ? "data_array" : "data_object"}
                  </span>
                  {di.name}
                </span>
                <input
                  className="topbar-actions__array-field"
                  value={displayVal}
                  onChange={(e) => {
                    const nums = e.target.value
                      .split(/[,\s]+/)
                      .map((s) => parseInt(s.trim(), 10))
                      .filter((n) => !isNaN(n));
                    if (nums.length > 0) onOverrideChange?.(di.name, nums);
                  }}
                  placeholder={di.kind === "array" ? "1, 2, 3" : "9"}
                  spellCheck={false}
                />
              </div>
            );
          })}
        </div>
      ) : (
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
      )}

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
