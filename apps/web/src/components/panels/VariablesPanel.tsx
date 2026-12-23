import { usePlaybackStore } from "../../store/usePlaybackStore";
import { formatValue } from "./formatValue";
import "../../styles/VariablesPanel.scss";

interface VariablesPanelProps {
  getFrameVariables?: () => Record<string, unknown>;
}

const SPARKLINE_MAX_SAMPLES = 25;

// Numeric history for `name`, newest first, walking back from `upto` until the
// variable drops out of scope (undefined) or stops being numeric.
function numericHistory(
  steps: readonly { variables?: Record<string, unknown> }[],
  upto: number,
  name: string
): number[] {
  const history: number[] = [];
  for (let i = upto; i >= 0 && history.length < SPARKLINE_MAX_SAMPLES; i--) {
    const v = steps[i]?.variables?.[name];
    if (typeof v !== "number") break;
    history.push(v);
  }
  return history;
}

function Sparkline({ history }: { history: number[] }) {
  if (history.length < 2) return null;
  const min = Math.min(...history);
  const max = Math.max(...history);
  const span = max - min || 1;
  const w = 56, h = 14, pad = 2;
  const step = (w - pad * 2) / (history.length - 1);
  const points = history.map((v, i) => {
    const x = pad + i * step;
    const y = pad + (1 - (v - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const [cx, cy] = points[0].split(",");

  return (
    <svg width={w} height={h} className="variables-panel__sparkline">
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="rgba(245,166,35,0.3)"
        strokeWidth={1.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={2} fill="#f5a623" fillOpacity={0.85} />
    </svg>
  );
}

export function VariablesPanel({ getFrameVariables }: VariablesPanelProps) {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps = usePlaybackStore((s) => s.steps);
  const stepVars = steps[currentIndex]?.variables as Record<string, unknown> | undefined;
  const vars = stepVars ?? getFrameVariables?.() ?? {};
  const rows = Object.entries(vars).filter(([k]) => !k.startsWith("__"));

  return (
    <div className="variables-panel">
      <div className="variables-panel__header">Variables</div>
      <div className="variables-panel__grid">
        {rows.length ? (
          rows.map(([name, value]) => {
            const isArray = Array.isArray(value);
            return (
              <div
                key={name}
                className={`variables-panel__tile${isArray ? " variables-panel__tile--array" : ""}`}
              >
                <div className="variables-panel__tile-head">
                  <span className="variables-panel__name">{name}</span>
                  {isArray && (
                    <span className="variables-panel__type">list·{(value as unknown[]).length}</span>
                  )}
                </div>
                {isArray ? (
                  <div className="variables-panel__chips">
                    {/* the value is in the key: a changed item remounts and animates */}
                    {(value as unknown[]).map((v, i) => (
                      <span key={`${i}:${formatValue(v)}`} className="variables-panel__chip">{formatValue(v)}</span>
                    ))}
                  </div>
                ) : (
                  <>
                    <span key={formatValue(value)} className="variables-panel__value">{formatValue(value)}</span>
                    {typeof value === "number" && (
                      <Sparkline history={numericHistory(steps, currentIndex, name)} />
                    )}
                  </>
                )}
              </div>
            );
          })
        ) : (
          <div className="variables-panel__empty">No variables</div>
        )}
      </div>
    </div>
  );
}
