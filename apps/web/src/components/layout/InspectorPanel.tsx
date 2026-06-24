import { useAlgorithmStore } from "../../store/useAlgorithmStore";
import "../../styles/InspectorPanel.scss";

// TODO Phase 3b: source from IAlgorithmDescriptor in @algoviz/algorithms instead of this map
const DESCRIPTORS: Record<
  string,
  {
    description: string;
    complexity: { best: string; average: string; worst: string; space: string };
    pseudocode: { line: string; highlight?: boolean }[];
  }
> = {
  BubbleSort: {
    description:
      "A simple sorting algorithm that repeatedly steps through the input list, comparing adjacent elements and swapping them if needed.",
    complexity: { best: "O(n)", average: "O(n\u00B2)", worst: "O(n\u00B2)", space: "O(1)" },
    pseudocode: [
      { line: "for i = 0 to n-1" },
      { line: "  for j = 0 to n-i-1" },
      { line: "    if A[j] > A[j+1]", highlight: true },
      { line: "      swap A[j], A[j+1]" },
    ],
  },
};

export function InspectorPanel() {
  const selected = useAlgorithmStore((s) => s.selectedName);
  const descriptor = (selected && DESCRIPTORS[selected]) || DESCRIPTORS.BubbleSort;

  return (
    <div className="inspector-panel">
      <div className="inspector-panel__header">Inspector</div>
      <div className="inspector-panel__body">
        <section>
          <h3 className="inspector-panel__title">
            <span className="material-symbols-outlined">info</span>
            {selected ?? "Bubble Sort"}
          </h3>
          <p className="inspector-panel__description">{descriptor.description}</p>
        </section>

        <section className="inspector-panel__card">
          <h4 className="inspector-panel__card-title">Complexity</h4>
          <div className="inspector-panel__row">
            <span>Time (Best)</span>
            <span className="inspector-panel__badge inspector-panel__badge--good">{descriptor.complexity.best}</span>
          </div>
          <div className="inspector-panel__row">
            <span>Time (Average)</span>
            <span className="inspector-panel__badge inspector-panel__badge--bad">{descriptor.complexity.average}</span>
          </div>
          <div className="inspector-panel__row">
            <span>Time (Worst)</span>
            <span className="inspector-panel__badge inspector-panel__badge--bad">{descriptor.complexity.worst}</span>
          </div>
          <div className="inspector-panel__divider" />
          <div className="inspector-panel__row">
            <span>Space</span>
            <span className="inspector-panel__badge inspector-panel__badge--good">{descriptor.complexity.space}</span>
          </div>
        </section>

        <section>
          <h4 className="inspector-panel__card-title">
            <span className="material-symbols-outlined">code</span> Pseudocode
          </h4>
          <div className="inspector-panel__pseudocode">
            {descriptor.pseudocode.map((row, idx) => (
              <div
                key={idx}
                className={`inspector-panel__pseudo-line${row.highlight ? " inspector-panel__pseudo-line--active" : ""}`}
                style={{ paddingLeft: `${(row.line.match(/^\s*/)?.[0].length ?? 0) * 4 + 8}px` }}
              >
                {row.line.trim()}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
