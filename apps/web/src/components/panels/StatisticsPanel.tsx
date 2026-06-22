import { usePlaybackStore } from "../../store/usePlaybackStore";

export function StatisticsPanel() {
  const { steps, currentIndex } = usePlaybackStore();
  const stats = steps[currentIndex]?.runningStats;

  if (!stats) return <div className="statistics-panel">No data</div>;

  return (
    <div className="statistics-panel">
      <div>Comparisons: {stats.comparisons}</div>
      <div>Swaps: {stats.swaps}</div>
      <div>Inserts: {stats.inserts}</div>
      <div>Deletes: {stats.deletes}</div>
    </div>
  );
}