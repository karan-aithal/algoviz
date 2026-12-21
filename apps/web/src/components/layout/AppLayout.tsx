
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { useResizable } from "../../hooks/useResizable";
import { useFileStore } from "../../store/useFileStore";
import "../../styles/app_layout.scss";

function EditorHeader() {
  const files = useFileStore((s) => s.files);
  const activeFileId = useFileStore((s) => s.activeFileId);
  const active = files.find((f) => f.id === activeFileId) ?? files[0];
  return (
    <div className="app-layout__editor-header">
      <span className="app-layout__editor-header-label">Code</span>
      {active && <span className="app-layout__editor-header-file">{active.name}</span>}
    </div>
  );
}

function Divider({ onPointerDown }: { onPointerDown: (e: React.PointerEvent) => void }) {
  return (
    <div className="app-layout__divider" onPointerDown={onPointerDown}>
      <div className="app-layout__divider-bar" />
    </div>
  );
}

interface AppLayoutProps {
  topBarCenter: ReactNode; // algorithm/structure selectors
  topBarActions: ReactNode; // Build / Debug
  activityBar: ReactNode;
  explorer: ReactNode;
  editor: ReactNode;
  canvas?: ReactNode; // optional
  inspector: ReactNode;
  bottomDock: ReactNode; // tabs + timeline/stats panel
  statusBar: ReactNode;
}

export function AppLayout({
  topBarCenter,
  topBarActions,
  activityBar,
  explorer,
  editor,
  canvas,
  inspector,
  bottomDock,
  statusBar,
}: AppLayoutProps) {
  const explorer_ = useResizable(260, { min: 160, max: 480 });
  const editor_ = useResizable(480, { min: 280, max: 1000 });
  const [editorDragged, setEditorDragged] = useState(false);
  const editorPanelRef = useRef<HTMLDivElement>(null);

  const startEditorDrag = (e: React.PointerEvent) => {
    const measured = editorDragged ? undefined : editorPanelRef.current?.getBoundingClientRect().width;
    setEditorDragged(true);
    editor_.startDrag(e, measured);
  };

  return (
    <div className="app-layout">
      <header className="app-layout__topbar">
        <div className="app-layout__brand">AlgoViz</div>
        <div className="app-layout__topbar-center">{topBarCenter}</div>
        <div className="app-layout__topbar-actions">{topBarActions}</div>
      </header>

      <div className="app-layout__workspace">
        <nav className="app-layout__activity-bar">{activityBar}</nav>
        <aside className="app-layout__explorer" style={{ width: explorer_.value }}>{explorer}</aside>
        <Divider onPointerDown={explorer_.startDrag} />

        <div className="app-layout__center">
          <div
            ref={editorPanelRef}
            className="app-layout__editor"
            style={canvas ? (editorDragged ? { width: editor_.value, flex: "0 0 auto" } : { flex: "1 1 45%" }) : undefined}
          >
            <EditorHeader />
            <div className="app-layout__editor-card">{editor}</div>
          </div>
          {canvas && (
            <>
              <Divider onPointerDown={startEditorDrag} />
              <div className="app-layout__canvas" style={editorDragged ? undefined : { flex: "1 1 55%" }}>{canvas}</div>
            </>
          )}
        </div>

        <aside className="app-layout__inspector">{inspector}</aside>
      </div>

      <footer className="app-layout__bottom-dock">{bottomDock}</footer>
      <div className="app-layout__status-bar">{statusBar}</div>
    </div>
  );
}