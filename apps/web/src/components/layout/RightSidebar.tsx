import { useResizable } from "../../hooks/useResizable";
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
  const concept = useResizable(280, { min: 120, max: 600, axis: "y" });
  const vars = useResizable(180, { min: 80, max: 400, axis: "y" });

  return (
    <div className="right-sidebar">
      <div className="right-sidebar__section" style={{ height: concept.value, flex: "0 0 auto" }}>
        <InspectorPanel />
      </div>
      <RowDivider onPointerDown={concept.startDrag} />
      <div className="right-sidebar__section" style={{ height: vars.value, flex: "0 0 auto" }}>
        <VariablesPanel />
      </div>
      <RowDivider onPointerDown={vars.startDrag} />
      <div className="right-sidebar__section" style={{ flex: "1 1 auto", minHeight: 100 }}>
        <CallStackPanel />
      </div>
    </div>
  );
}
