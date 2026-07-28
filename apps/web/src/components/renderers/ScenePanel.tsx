import { SceneRendererHost } from "./SceneRendererHost";
import { FloatingPlaybackBar } from "../controls/FloatingPlaybackBar";
import { VizOverlay } from "./VizOverlay";
import "../../styles/ScenePanel.scss";

export function ScenePanel({
  outputLines = [],
  children, // playback controls
}: {
  outputLines?: string[];
  children?: React.ReactNode;
}) {
  return (
    <div className="scene-panel">
      <div className="scene-panel__header">
        <span className="scene-panel__title">Visual</span>
        <span className="scene-panel__kbd">← → space r</span>
      </div>
      <div className="scene-panel__content">
        <SceneRendererHost outputLines={outputLines} />
        <VizOverlay />
      </div>
      {children && <FloatingPlaybackBar>{children}</FloatingPlaybackBar>}
    </div>
  );
}
