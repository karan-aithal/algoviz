import { usePlaybackStore } from "../../store/usePlaybackStore";

interface Props {
  getFrameVariables(frameId: string | undefined): Readonly<Record<string, unknown>>;
}

export function VariablesPanel({ getFrameVariables }: Props) {
  const { steps, currentIndex } = usePlaybackStore();
  const step = steps[currentIndex];
  const vars = getFrameVariables(step?.lineRef.frameId);

  return (
    <div className="variables-panel">
      {Object.entries(vars).map(([name, value]) => (
        <div key={name}>
          <span className="var-name">{name}</span> = <span className="var-value">{String(value)}</span>
        </div>
      ))}
    </div>
  );
}