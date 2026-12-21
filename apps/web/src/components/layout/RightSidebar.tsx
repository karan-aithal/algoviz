import { useResizable } from "../../hooks/useResizable";
import { useUiStore } from "../../store/useUiStore";
import { InspectorPanel } from "./InspectorPanel";
import { VariablesPanel } from "../panels/VariablesPanel";
import { CallStackPanel } from "../panels/CallStackPanel";
import "../../styles/RightSidebar.scss";

function RowDivider({ onPointerDown }: { onPointerDown: (e: React.PointerEvent) => void }) {
  return (
    <div className="right-sidebar__divider" onPointerDown={onPointerDown}>
      <div className="right-sidebar__divider-bar" />
    </div>
  );
}

export function RightSidebar() {
  const setUi = useUiStore((s) => s.set);
  const conceptHeight = useUiStore((s) => s.inspectorConceptHeight);
  const varsHeight = useUiStore((s) => s.inspectorVarsHeight);

  const concept = useResizable(conceptHeight, {
    min: 120, max: 600, axis: "y",
    onCommit: (v) => setUi("inspectorConceptHeight", v),
  });
  const vars = useResizable(varsHeight, {
    min: 80, max: 400, axis: "y",
    onCommit: (v) => setUi("inspectorVarsHeight", v),
  });

  return (
    <div className="right-sidebar">
      {/* the two sized sections shrink on short screens so the call stack stays visible */}
      <div className="right-sidebar__section" style={{ height: concept.value, flex: "0 1 auto" }}>
        <InspectorPanel />
      </div>
      <RowDivider onPointerDown={concept.startDrag} />
      <div className="right-sidebar__section" style={{ height: vars.value, flex: "0 1 auto" }}>
        <VariablesPanel />
      </div>
      <RowDivider onPointerDown={vars.startDrag} />
      <div className="right-sidebar__section" style={{ flex: "1 1 auto", minHeight: 100 }}>
        <CallStackPanel />
      </div>
    </div>
  );
}
