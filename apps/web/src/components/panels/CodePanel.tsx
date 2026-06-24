import "../../styles/CodePanel.scss";

interface CodePanelProps {
  sourceLines: string[];
  currentLine?: number; // 1-indexed; wire from Step.location in Phase 3b
}

export function CodePanel({ sourceLines, currentLine }: CodePanelProps) {
  return (
    <pre className="code-panel">
      {sourceLines.map((line, idx) => {
        const lineNo = idx + 1;
        const active = lineNo === currentLine;
        return (
          <div key={lineNo} className={`code-panel__line${active ? " code-panel__line--active" : ""}`}>
            <span className="code-panel__lineno">{lineNo}</span>
            <span className="code-panel__text">{line}</span>
          </div>
        );
      })}
    </pre>
  );
}
