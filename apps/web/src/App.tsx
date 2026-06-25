import { useCallback, useRef, useState } from "react";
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
import { CodeEditor } from "./components/panels/CodeEditor";
import { ErrorPanel } from "./components/panels/ErrorPanel";
import { StatisticsPanel } from "./components/panels/StatisticsPanel";
import { TimelinePanel } from "./components/panels/TimelinePanel";
import { VariablesPanel } from "./components/panels/VariablesPanel";
import { SceneRendererHost } from "./components/renderers/SceneRendererHost";
import { usePlaybackStore } from "./store/usePlaybackStore";
import { useFileStore } from "./store/useFileStore";
import { useAlgorithmStore } from "./store/useAlgorithmStore";
import { useEngineBridge } from "./hooks/useEngineBridge";
import { CppCompilerService, type CompileError, type DetectedInput } from "./services/CppCompilerService";
import type { OnMount } from "@monaco-editor/react";
import "./styles/App.scss";

const compiler = new CppCompilerService();

// Parse comma-separated numbers like "4, 2, 7, 1" → Entry[]
function parseInputArray(raw: string): Entry<number>[] {
  return raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter((s) => /^-?\d+$/.test(s))
    .map((s, i) => ({ id: `n${i}`, value: parseInt(s, 10) }));
}

export function App() {
  const steps    = usePlaybackStore((s) => s.steps);
  const setSteps = usePlaybackStore((s) => s.setSteps);

  const files        = useFileStore((s) => s.files);
  const activeFileId = useFileStore((s) => s.activeFileId);
  const updateFile   = useFileStore((s) => s.updateFile);
  const activeFile   = files.find((f) => f.id === activeFileId) ?? files[0];

  const setSelectedAlgo = useAlgorithmStore((s) => s.setSelected);

  const [compileErrors, setCompileErrors] = useState<CompileError[]>([]);
  const [inputArrayRaw, setInputArrayRaw] = useState("4, 2, 7, 1");
  const [isDebugMode, setIsDebugMode]     = useState(false);
  const [compileStatus, setCompileStatus] = useState<"idle" | "ok" | "error">("idle");
  const [detectedInputs, setDetectedInputs] = useState<DetectedInput[]>([]);
  const [inputOverrides, setInputOverrides] = useState<Record<string, number[]>>({});

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const engineRef = useEngineBridge(steps);

  // ── Build / Debug ──────────────────────────────────────────────────────────

  const runBuild = useCallback((debugMode: boolean) => {
    if (!activeFile) return;
    const inputEntries = parseInputArray(inputArrayRaw);
    if (inputEntries.length === 0) {
      setCompileErrors([{ line: 1, col: 1, message: "Input array is empty or invalid. Use comma-separated integers.", severity: "error" }]);
      setCompileStatus("error");
      return;
    }

    // Use inputOverrides if available, otherwise use UI input
    const effectiveOverrides = Object.keys(inputOverrides).length > 0 ? inputOverrides : undefined;
    const result = compiler.compile(activeFile.content, inputEntries, effectiveOverrides);
    setCompileErrors(result.errors);

    // Update detected inputs when available
    if (result.detectedInputs && result.detectedInputs.length > 0) {
      setDetectedInputs(result.detectedInputs);
      // Initialize overrides from detected if not already set
      setInputOverrides(prev => {
        const updated = { ...prev };
        for (const di of result.detectedInputs!) {
          if (!(di.name in updated)) updated[di.name] = di.values;
        }
        return updated;
      });
    }

    if (result.ok && result.steps) {
      setSteps(result.steps);
      setCompileStatus("ok");
      setIsDebugMode(debugMode);
      if (result.algorithmName) setSelectedAlgo(result.algorithmName);
      // Auto-start play unless in debug mode
      if (!debugMode) {
        setTimeout(() => engineRef.play(), 100);
      }
    } else {
      setCompileStatus("error");
    }
  }, [activeFile, inputArrayRaw, inputOverrides, setSteps, engineRef]);

  // ── Jump to error line in editor ───────────────────────────────────────────

  const jumpToLine = useCallback((line: number) => {
    const ed = editorRef.current;
    if (!ed) return;
    ed.revealLineInCenter(line);
    ed.setPosition({ lineNumber: line, column: 1 });
    ed.focus();
  }, []);

  // ── Top bar action wiring ──────────────────────────────────────────────────

  const topBarActions = (
    <TopBarActions
      inputArrayRaw={inputArrayRaw}
      onInputArrayChange={setInputArrayRaw}
      onBuild={() => runBuild(false)}
      onDebug={() => runBuild(true)}
      compileStatus={compileStatus}
      detectedInputs={detectedInputs}
      inputOverrides={inputOverrides}
      onOverrideChange={(name, values) =>
        setInputOverrides(prev => ({ ...prev, [name]: values }))
      }
    />
  );

  const activeLine = isDebugMode ? engineRef.currentStep?.lineRef?.line : undefined;

  return (
    <AppLayout
      topBarCenter={<TopBarSelectors />}
      topBarActions={topBarActions}
      activityBar={<ActivityBar />}
      explorer={<ExplorerPanel />}
      editor={
        activeFile ? (
          <CodeEditor
            key={activeFile.id}
            fileId={activeFile.id}
            content={activeFile.content}
            language="cpp"
            activeLine={activeLine}
            readOnly={false}
            onChange={(c) => {
              updateFile(activeFile.id, c);
              setCompileStatus("idle");
              setCompileErrors([]);
            }}
            onEditorMount={(ed) => { editorRef.current = ed; }}
          />
        ) : null
      }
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
          variables={<VariablesPanel />}
          statistics={<StatisticsPanel />}
          liveStats={<StatisticsPanel />}
          errors={<ErrorPanel errors={compileErrors} onJumpToLine={jumpToLine} />}
          errorCount={compileErrors.filter((e) => e.severity === "error").length}
        />
      }
      statusBar={<StatusBar />}
    />
  );
}
