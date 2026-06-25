import { usePlaybackStore } from "../../store/usePlaybackStore";

interface VariablesPanelProps {
  getFrameVariables?: () => Record<string, unknown>;
}

export function VariablesPanel({ getFrameVariables }: VariablesPanelProps) {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps = usePlaybackStore((s) => s.steps);
  const stepVars = steps[currentIndex]?.variables as Record<string, unknown> | undefined;
  const vars = stepVars ?? getFrameVariables?.() ?? {};
  const rows = Object.entries(vars);

  return (
    <table className="variables-panel">
      <thead>
        <tr>
          <th>Name</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        {rows.length ? (
          rows.map(([name, value]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{String(value)}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={2} className="variables-panel__empty">
              No variables
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
