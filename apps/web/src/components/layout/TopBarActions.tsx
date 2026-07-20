import { useState, useEffect, useRef } from "react";
import type { DetectedInput } from "../../services/CppCompilerService";
import "../../styles/topbar_actions.scss";

// ── Helper: parse matrix text → number[][] ────────────────────────────────────
// Accepts two formats:
//   JSON:  [[1,1,1],[1,0,1],[1,1,1]]
//   Rows:  1,1,1; 1,0,1; 1,1,1
function parseMatrixText(raw: string): number[][] | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Try JSON-like format
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed) && parsed.every(Array.isArray)) {
        return (parsed as unknown[][]).map(row =>
          (row as unknown[]).map(v => (typeof v === "number" ? Math.trunc(v) : parseInt(String(v), 10))).filter(n => !isNaN(n))
        ).filter(row => row.length > 0);
      }
    } catch { /* fall through to row-separator format */ }
  }
  // Row-separator format: "1,1,1; 1,0,1; 1,1,1"
  const rows = trimmed.split(/\s*[;\n]\s*/).map(r =>
    r.split(/[,\s]+/).map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n))
  ).filter(r => r.length > 0);
  return rows.length > 0 ? rows : null;
}

// ── Matrix input field ────────────────────────────────────────────────────────

interface MatrixFieldProps {
  di: DetectedInput;
  committedRows: number[][];
  onMatrixOverrideChange?(name: string, rows: number[][]): void;
}

function MatrixInputField({ di, committedRows, onMatrixOverrideChange }: MatrixFieldProps) {
  const rowsToText = (rows: number[][]) =>
    rows.length > 0 ? rows.map(r => r.join(", ")).join(";\n") : "";

  const [text, setText] = useState<string>(rowsToText(committedRows));
  const prevRows = useRef(committedRows);

  useEffect(() => {
    if (prevRows.current !== committedRows) {
      prevRows.current = committedRows;
      const newText = rowsToText(committedRows);
      if (newText !== text) setText(newText);
    }
  }, [committedRows, text]);

  const parseAndCommit = (raw: string) => {
    const rows = parseMatrixText(raw);
    if (rows && rows.length > 0) onMatrixOverrideChange?.(di.name, rows);
  };

  const isEmpty = committedRows.length === 0 && text.trim() === "";

  return (
    <div
      className="topbar-actions__detected-input topbar-actions__detected-input--matrix"
      title={`2D Matrix: ${di.name}`}
    >
      <span className="topbar-actions__detected-label">
        <span className="material-symbols-outlined topbar-actions__array-icon">grid_on</span>
        {di.name}
      </span>
      <textarea
        className={`topbar-actions__matrix-field${isEmpty ? " topbar-actions__array-field--empty" : ""}`}
        value={text}
        rows={Math.max(2, committedRows.length)}
        onChange={(e) => {
          setText(e.target.value);
          parseAndCommit(e.target.value);
        }}
        onBlur={() => {
          const rows = parseMatrixText(text);
          if (rows && rows.length > 0) {
            setText(rowsToText(rows));
            onMatrixOverrideChange?.(di.name, rows);
          }
        }}
        placeholder={"e.g.\n1, 1, 1;\n1, 0, 1;\n1, 1, 1"}
        spellCheck={false}
      />
    </div>
  );
}

// ── String input field ────────────────────────────────────────────────────────

interface StringFieldProps {
  di: DetectedInput;
  committed: string;
  onStringOverrideChange?(name: string, text: string): void;
}

function StringInputField({ di, committed, onStringOverrideChange }: StringFieldProps) {
  const [text, setText] = useState<string>(committed);
  const prevCommitted = useRef(committed);

  useEffect(() => {
    if (prevCommitted.current !== committed) {
      prevCommitted.current = committed;
      if (committed !== text) setText(committed);
    }
  }, [committed, text]);

  return (
    <div className="topbar-actions__detected-input" title={`String: ${di.name}`}>
      <span className="topbar-actions__detected-label">
        <span className="material-symbols-outlined topbar-actions__array-icon">text_fields</span>
        {di.name}
      </span>
      <input
        className={`topbar-actions__array-field${text.trim() === "" ? " topbar-actions__array-field--empty" : ""}`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onStringOverrideChange?.(di.name, e.target.value);
        }}
        placeholder='e.g. "anagram"'
        spellCheck={false}
      />
    </div>
  );
}

// ── Per-field component with local text state ─────────────────────────────────
// Decouples the raw typed text from the committed numeric array so that
// intermediate keystrokes (trailing comma, spaces) don't snap the field back.

interface FieldProps {
  di: DetectedInput;
  committed: number[];
  onOverrideChange?(name: string, values: number[]): void;
}

function DetectedInputField({ di, committed, onOverrideChange }: FieldProps) {
  // initialise from committed values; empty string if none yet
  const [text, setText] = useState<string>(committed.length ? committed.join(", ") : "");
  const prevCommitted = useRef(committed);

  // Sync text when committed values change externally (e.g. after re-compile)
  useEffect(() => {
    if (prevCommitted.current !== committed) {
      prevCommitted.current = committed;
      // Only override if the user hasn't typed anything yet, or if the parent
      // pushed genuinely new data (different length/values)
      const currentNums = text
        .split(/[,\s]+/)
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));
      const changed =
        committed.length !== currentNums.length ||
        committed.some((v, i) => v !== currentNums[i]);
      if (committed.length > 0 && changed) {
        setText(committed.join(", "));
      }
    }
  }, [committed, text]);

  const parseAndCommit = (raw: string) => {
    const nums = raw
      .split(/[,\s]+/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n));
    if (nums.length > 0) onOverrideChange?.(di.name, nums);
  };

  const isEmpty = committed.length === 0 && text.trim() === "";

  return (
    <div
      className="topbar-actions__detected-input"
      title={`${di.kind === "array" ? "Array" : "Variable"}: ${di.name}`}
    >
      <span className="topbar-actions__detected-label">
        <span className="material-symbols-outlined topbar-actions__array-icon">
          {di.kind === "array" ? "data_array" : "data_object"}
        </span>
        {di.name}
      </span>
      <input
        className={`topbar-actions__array-field${isEmpty ? " topbar-actions__array-field--empty" : ""}`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          parseAndCommit(e.target.value);
        }}
        onBlur={() => {
          // Normalise text to canonical "n, n, n" form on blur
          const nums = text
            .split(/[,\s]+/)
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => !isNaN(n));
          if (nums.length > 0) {
            setText(nums.join(", "));
            onOverrideChange?.(di.name, nums);
          }
        }}
        placeholder={di.kind === "array" ? "e.g. 2, 7, 11, 15" : "e.g. 9"}
        spellCheck={false}
      />
    </div>
  );
}

interface TopBarActionsProps {
  inputArrayRaw?: string;
  onInputArrayChange?(val: string): void;
  onCompile?(): void;
  onRun?(): void;
  onDebug?(): void;
  isCompiled?: boolean;
  compileStatus?: "idle" | "ok" | "error";
  hasArrayInput?: boolean;
  detectedInputs?: DetectedInput[];
  inputOverrides?: Record<string, number[]>;
  matrixOverrides?: Record<string, number[][]>;
  stringOverrides?: Record<string, string>;
  onOverrideChange?(name: string, values: number[]): void;
  onMatrixOverrideChange?(name: string, rows: number[][]): void;
  onStringOverrideChange?(name: string, text: string): void;
}

export function TopBarActions({
  inputArrayRaw = "",
  onInputArrayChange,
  onCompile,
  onRun,
  onDebug,
  isCompiled = false,
  compileStatus = "idle",
  hasArrayInput = true,
  detectedInputs = [],
  inputOverrides = {},
  matrixOverrides = {},
  stringOverrides = {},
  onOverrideChange,
  onMatrixOverrideChange,
  onStringOverrideChange,
}: TopBarActionsProps) {
  const hasDetected = detectedInputs.length > 0;

  return (
    <div className="topbar-actions">
      {/* Input fields — shown once detected inputs are available, or after a successful compile.
          The main array field and any detected params (secondary arrays, matrices, scalars like
          target/k) are independent inputs and render side by side, not as alternatives — hiding
          the array field whenever any other param was detected left the primary array uneditable. */}
      {(isCompiled || hasDetected) && (
        <>
          {hasArrayInput && (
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
          {hasDetected && (
            <div className="topbar-actions__detected-inputs">
              {detectedInputs.map((di) =>
                di.kind === "matrix" ? (
                  <MatrixInputField
                    key={di.name}
                    di={di}
                    committedRows={matrixOverrides[di.name] ?? di.rows ?? []}
                    onMatrixOverrideChange={onMatrixOverrideChange}
                  />
                ) : di.kind === "string" ? (
                  <StringInputField
                    key={di.name}
                    di={di}
                    committed={stringOverrides[di.name] ?? di.text ?? ""}
                    onStringOverrideChange={onStringOverrideChange}
                  />
                ) : (
                  <DetectedInputField
                    key={di.name}
                    di={di}
                    committed={inputOverrides[di.name] ?? di.values}
                    onOverrideChange={onOverrideChange}
                  />
                )
              )}
            </div>
          )}
        </>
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

      <button className="topbar-actions__icon-btn" title="Search">
        <span className="material-symbols-outlined">search</span>
      </button>
      <button className="topbar-actions__icon-btn" title="Theme">
        <span className="material-symbols-outlined">contrast</span>
      </button>
    </div>
  );
}
