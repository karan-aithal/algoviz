import { useState } from "react";
import type { DetectedInput } from "../../services/CppCompilerService";
import "../../styles/topbar_actions.scss";
import "../../styles/editor_inputs.scss";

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
        );
      }
    } catch { /* fall through to row-separator format */ }
  }
  // Row-separator format: "1,1,1; 1,0,1; 1,1,1". A "-" row is an empty one
  // (a graph node with no edges), so rows keep their numbers.
  const rows = trimmed.split(/\s*[;\n]\s*/).filter(r => r.trim() !== "").map(r =>
    r.split(/[,\s]+/).map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n))
  );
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
    rows.length > 0 ? rows.map(r => r.join(", ") || "-").join(";\n") : "";

  const [text, setText] = useState<string>(rowsToText(committedRows));
  const [prevRows, setPrevRows] = useState(committedRows);
  if (prevRows !== committedRows) {
    setPrevRows(committedRows);
    setText(rowsToText(committedRows));
  }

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
  const [prevCommitted, setPrevCommitted] = useState(committed);
  if (prevCommitted !== committed) {
    setPrevCommitted(committed);
    setText(committed);
  }

  const multiline = di.name === "stdin" || di.multiline;

  return (
    <div
      className={`topbar-actions__detected-input${multiline ? " topbar-actions__detected-input--matrix" : ""}`}
      title={`String: ${di.name}`}
    >
      <span className="topbar-actions__detected-label">
        <span className="material-symbols-outlined topbar-actions__array-icon">text_fields</span>
        {di.name}
      </span>
      {multiline ? (
        // stdin and string vectors are split by line, and <input> drops line breaks
        <textarea
          className={`topbar-actions__matrix-field${text.trim() === "" ? " topbar-actions__matrix-field--empty" : ""}`}
          aria-label={di.multiline ? `${di.name}, one string per line` : "Program input (stdin)"}
          value={text}
          rows={Math.min(8, Math.max(2, text.split("\n").length))}
          onChange={(e) => {
            setText(e.target.value);
            onStringOverrideChange?.(di.name, e.target.value);
          }}
          placeholder={di.multiline ? "one string per line" : "program input"}
          spellCheck={false}
        />
      ) : (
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
      )}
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
  const [prevCommitted, setPrevCommitted] = useState(committed);

  // Sync text when committed values change externally (e.g. after re-compile)
  if (prevCommitted !== committed) {
    setPrevCommitted(committed);
    // Only override if the parent pushed genuinely new data (different length/values)
    const currentNums = text
      .split(/[,\s]+/)
      .map((n) => parseInt(n.trim(), 10))
      .filter((n) => !isNaN(n));
    const changed =
      committed.length !== currentNums.length ||
      committed.some((v, i) => v !== currentNums[i]);
    if (committed.length > 0 && changed) setText(committed.join(", "));
  }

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

interface EditorInputsProps {
  inputArrayRaw?: string;
  onInputArrayChange?(val: string): void;
  isCompiled?: boolean;
  hasArrayInput?: boolean;
  detectedInputs?: DetectedInput[];
  inputOverrides?: Record<string, number[]>;
  matrixOverrides?: Record<string, number[][]>;
  stringOverrides?: Record<string, string>;
  onOverrideChange?(name: string, values: number[]): void;
  onMatrixOverrideChange?(name: string, rows: number[][]): void;
  onStringOverrideChange?(name: string, text: string): void;
}

/** Program inputs (array, detected params) — sits directly under the code
 *  editor rather than the top bar, so it's shown once there's something to
 *  feed the program: a successful compile, or params detected in the source. */
export function EditorInputs({
  inputArrayRaw = "",
  onInputArrayChange,
  isCompiled = false,
  hasArrayInput = true,
  detectedInputs = [],
  inputOverrides = {},
  matrixOverrides = {},
  stringOverrides = {},
  onOverrideChange,
  onMatrixOverrideChange,
  onStringOverrideChange,
}: EditorInputsProps) {
  const hasDetected = detectedInputs.length > 0;
  if (!isCompiled && !hasDetected) return null;

  return (
    <div className="editor-inputs">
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
    </div>
  );
}
