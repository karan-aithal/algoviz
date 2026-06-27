
import type { ReactNode } from "react";
import "../../styles/app_layout.scss";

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
  return (
    <div className="app-layout">
      <header className="app-layout__topbar">
        <div className="app-layout__brand">AlgoViz</div>
        <div className="app-layout__topbar-center">{topBarCenter}</div>
        <div className="app-layout__topbar-actions">{topBarActions}</div>
      </header>

      <div className="app-layout__workspace">
        <nav className="app-layout__activity-bar">{activityBar}</nav>
        <aside className="app-layout__explorer">{explorer}</aside>

        <div className="app-layout__center">
          <div className="app-layout__editor">{editor}</div>
          {canvas && <div className="app-layout__canvas">{canvas}</div>}
        </div>

        <aside className="app-layout__inspector">{inspector}</aside>
      </div>

      <footer className="app-layout__bottom-dock">{bottomDock}</footer>
      <div className="app-layout__status-bar">{statusBar}</div>
    </div>
  );
}