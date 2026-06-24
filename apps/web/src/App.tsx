import { useEffect } from "react";
import { BubbleSort } from "@algoviz/algorithms/array/bubble-sort/BubbleSort";
import { AlgorithmRunner } from "@algoviz/algorithms/runner/AlgorithmRunner";
import type { Entry } from "@algoviz/core/models/Entry";
import { AppLayout } from "./components/layout/AppLayout";
import { ActivityBar } from "./components/layout/ActivityBar";
import { ExplorerPanel } from "./components/layout/ExplorerPanel";
import { InspectorPanel } from "./components/layout/InspectorPanel";
import { TopBarSelectors } from "./components/layout/TopBarSelectors";
import { TopBarActions } from "./components/layout/TopBarActions";
import { BottomDock } from "./components/layout/BottomDock";
import { StatusBar } from "./components/layout/StatusBar";
import { FloatingPlaybackBar } from "./components/controls/FloatingPlaybackBar";
import { PlaybackControls } from "./components/controls/PlaybackControls";
import { SpeedControl } from "./components/controls/SpeedControl";
import { CodePanel } from "./components/panels/CodePanel";
import { StatisticsPanel } from "./components/panels/StatisticsPanel";
import { TimelinePanel } from "./components/panels/TimelinePanel";
import { VariablesPanel } from "./components/panels/VariablesPanel";
import { SceneRendererHost } from "./components/renderers/SceneRendererHost";
import { usePlaybackStore } from "./store/usePlaybackStore";
import { useAlgorithmStore } from "./store/useAlgorithmStore";
import { useEngineBridge } from "./hooks/useEngineBridge";

const BUBBLESORT_SOURCE = [
  "void bubbleSort(int arr[], int n) {",
  "",
  "  for (int i = 0; i < n - 1; i++) {",
  "",
  "  for (int j = 0; j < n - i - 1; j++) {",
  "",
  "  // Compare adjacent elements",
  "",
  "  if (arr[j] > arr[j + 1]) {",
  "",
  "  // Swap them if they are in wrong order",
  "",
  "  swap(&arr[j], &arr[j + 1]);",
  "  }",
  "  }",
  "  }",
  "}",
];

const initial: Entry<number>[] = [4, 2, 7, 1].map((v, i) => ({ id: `n${i}`, value: v }));

export function App() {
  const steps = usePlaybackStore((s) => s.steps);
  const setSteps = usePlaybackStore((s) => s.setSteps);
  const setAvailable = useAlgorithmStore((s) => s.setAvailable);
  const setSelected = useAlgorithmStore((s) => s.setSelected);

  useEffect(() => {
    setAvailable(["BubbleSort"]);
    setSelected("BubbleSort");
    const result = new AlgorithmRunner().run(new BubbleSort(), initial);
    setSteps(result);
  }, [setAvailable, setSelected, setSteps]);

  const engineRef = useEngineBridge(steps);

  return (
    <AppLayout
      topBarCenter={<TopBarSelectors />}
      topBarActions={<TopBarActions />}
      activityBar={<ActivityBar />}
      explorer={<ExplorerPanel />}
      editor={<CodePanel sourceLines={BUBBLESORT_SOURCE} currentLine={engineRef.currentStep?.location?.line} />}
      canvas={
        <>
          <SceneRendererHost />
          <FloatingPlaybackBar>
            <PlaybackControls engineRef={engineRef} />
            <div className="floating-playback-bar__divider" />
            <SpeedControl engineRef={engineRef} />
          </FloatingPlaybackBar>
        </>
      }
      inspector={<InspectorPanel />}
      bottomDock={
        <BottomDock
          timeline={<TimelinePanel engineRef={engineRef} />}
          variables={<VariablesPanel getFrameVariables={() => ({})} />}
          statistics={<StatisticsPanel />}
          liveStats={<StatisticsPanel />}
        />
      }
      statusBar={<StatusBar />}
    />
  );
}