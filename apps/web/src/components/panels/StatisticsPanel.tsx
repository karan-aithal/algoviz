import { usePlaybackStore } from "../../store/usePlaybackStore";
import "../../styles/StatisticsPanel.scss";

const ICONS: Record<string, string> = {
  comparisons: "compare_arrows",
  swaps: "swap_horiz",
  reads: "visibility",
  writes: "edit",
  steps: "list",
};

export function StatisticsPanel() {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps = usePlaybackStore((s) => s.steps);
  const stats = steps[currentIndex]?.runningStats ?? { comparisons: 0, swaps: 0 };

  return (
    <div className="statistics-panel">
      <h5 className="statistics-panel__title">Live Statistics</h5>
      {Object.entries(stats).map(([label, value]) => (
        <div key={label} className="statistics-panel__card">
          <span className="statistics-panel__label">
            <span className="material-symbols-outlined">{ICONS[label] ?? "tag"}</span>
            {label.charAt(0).toUpperCase() + label.slice(1)}
          </span>
          <span className="statistics-panel__value">{String(value)}</span>
        </div>
      ))}
    </div>
  );
}
