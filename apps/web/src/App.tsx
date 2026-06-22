import { useEffect } from "react";
import { BubbleSort } from "@algoviz/algorithms/array/bubble-sort/BubbleSort";
import { AlgorithmRunner } from "@algoviz/algorithms/runner/AlgorithmRunner";
import type { Entry } from "@algoviz/core/models/Entry";
import { AppLayout } from "./components/layout/AppLayout";
import { AlgorithmPicker } from "./components/controls/AlgorithmPicker";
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
  "function bubbleSort(arr) {",
  "  for (i = 0; i < n - 1; i++) {",
  "    for (j = 0; j < n - i - 1; j++) {",
  "      if (arr[j] > arr[j+1]) swap(j, j+1);",
  "    }",
  "  }",
  "}",
];

const initial: Entry<number>[] = [5, 3, 4, 1].map((v, i) => ({ id: `n${i}`, value: v }));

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
      top={
        <>
          <AlgorithmPicker />
          <PlaybackControls engineRef={engineRef} />
          <SpeedControl engineRef={engineRef} />
        </>
      }
      left={<CodePanel sourceLines={BUBBLESORT_SOURCE} />}
      center={<SceneRendererHost />}
      right={
        <>
          <StatisticsPanel />
          <VariablesPanel getFrameVariables={() => ({})} />
        </>
      }
      bottom={<TimelinePanel engineRef={engineRef} />}
    />
  );
}


// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
// import './App.css'

// export default function App() {
//   return (
//     <>
//       <h1>Algo Visualizer</h1>

//       <section>Algorithm Picker</section>

//       <section>Code Panel</section>

//       <section>Scene Renderer</section>

//       <section>Playback Controls</section>

//       <section>Timeline</section>

//       <section>Statistics</section>

//       <section>Variables</section>
//     </>
//   );
// }
