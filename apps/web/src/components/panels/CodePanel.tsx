import { usePlaybackStore } from "../../store/usePlaybackStore";

interface Props {
  sourceLines: readonly string[];
}

export function CodePanel({ sourceLines }: Props) {
  const { steps, currentIndex } = usePlaybackStore();
  const activeLine = steps[currentIndex]?.lineRef.line;

  return (
    <pre className="code-panel">
      {sourceLines.map((line, i) => {
        const lineNo = i + 1;
        return (
          <div key={lineNo} className={lineNo === activeLine ? "code-line active" : "code-line"}>
            <span className="line-no">{lineNo}</span>
            <span className="line-text">{line}</span>
          </div>
        );
      })}
    </pre>
  );
}