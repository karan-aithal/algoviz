import { useCallback, useEffect, useRef, useState } from "react";
import type { Entry } from "@algoviz/core/models/Entry";
import { AppLayout } from "./components/layout/AppLayout";
import { ActivityBar } from "./components/layout/ActivityBar";
import { ExplorerPanel } from "./components/layout/ExplorerPanel";
import { InspectorPanel } from "./components/layout/InspectorPanel";
import { TopBarSelectors } from "./components/layout/TopBarSelectors";
import { TopBarActions } from "./components/layout/TopBarActions";
import { BottomDock } from "./components/layout/BottomDock";
import { StatusBar } from "./components/layout/StatusBar";
import { PlaybackControls } from "./components/controls/PlaybackControls";
import { SpeedControl } from "./components/controls/SpeedControl";
import { CodeEditor } from "./components/panels/CodeEditor";
import { ErrorPanel } from "./components/panels/ErrorPanel";
import { StatisticsPanel } from "./components/panels/StatisticsPanel";
import { TimelinePanel } from "./components/panels/TimelinePanel";
import { VariablesPanel } from "./components/panels/VariablesPanel";
import { ScenePanel } from "./components/renderers/ScenePanel";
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
  const [inputArrayRaw, setInputArrayRaw] = useState("");
  const [isDebugMode, setIsDebugMode]     = useState(false);
  const [compileStatus, setCompileStatus] = useState<"idle" | "ok" | "error">("idle");
  const [detectedInputs, setDetectedInputs] = useState<DetectedInput[]>([]);
  const [inputOverrides, setInputOverrides] = useState<Record<string, number[]>>({});
  const [matrixOverrides, setMatrixOverrides] = useState<Record<string, number[][]>>({});
  const [isCompiled, setIsCompiled] = useState(false);
  const outputLines = usePlaybackStore((s) => s.outputLines);

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const engineRef = useEngineBridge(steps);

  // Global playback shortcuts: ← → step, space play/pause, r restart
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (steps.length === 0) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], .monaco-editor")) return;
      switch (e.key) {
        case "ArrowLeft":  e.preventDefault(); engineRef.prev(); break;
        case "ArrowRight": e.preventDefault(); engineRef.next(); break;
        case " ":          e.preventDefault(); engineRef.isPlaying ? engineRef.pause() : engineRef.play(); break;
        case "r": case "R": e.preventDefault(); engineRef.restart(); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps.length, engineRef]);

  // ── Compile (parse + generate steps) ─────────────────────────────────────

  const runCompile = useCallback((debugMode: boolean, autoPlay = false) => {
    if (!activeFile) return;
    const inputEntries = parseInputArray(inputArrayRaw);

    // Always pass current overrides so recompiling with new values works
    const effectiveOverrides = Object.keys(inputOverrides).length > 0 ? inputOverrides : undefined;
    const effectiveMatrixOverrides = Object.keys(matrixOverrides).length > 0 ? matrixOverrides : undefined;
    const result = compiler.compile(activeFile.content, inputEntries, effectiveOverrides, effectiveMatrixOverrides);
    setCompileErrors(result.errors);

    if (result.detectedInputs && result.detectedInputs.length > 0) {
      setDetectedInputs(result.detectedInputs);
      // Seed overrides ONLY for initialised vars not yet overridden
      // (don't clobber values the user already typed)
      setInputOverrides(prev => {
        const updated = { ...prev };
        for (const di of result.detectedInputs!) {
          if (di.kind !== "matrix" && !(di.name in updated) && di.values.length > 0) {
            updated[di.name] = di.values;
          }
        }
        return updated;
      });
      setMatrixOverrides(prev => {
        const updated = { ...prev };
        for (const di of result.detectedInputs!) {
          if (di.kind === "matrix" && !(di.name in updated) && di.rows && di.rows.length > 0) {
            updated[di.name] = di.rows;
          }
        }
        return updated;
      });
    }

    if (result.ok && result.steps) {
      setSteps(result.steps, result.primaryArray ?? "array", result.outputLines);
      setCompileStatus("ok");
      setIsCompiled(true);
      setIsDebugMode(debugMode);
      if (result.algorithmName) setSelectedAlgo(result.algorithmName);
      if (autoPlay && !debugMode) setTimeout(() => engineRef.play(), 50);
    } else {
      setCompileStatus("error");
      setIsCompiled(false);
    }
  }, [activeFile, inputArrayRaw, inputOverrides, matrixOverrides, setSteps, engineRef]);

  // ── Run: always recompile with current inputs, then play ──────────────────
  // This ensures changed input values are picked up without a separate Compile click.
  const runPlay = useCallback(() => {
    runCompile(false, true);
  }, [runCompile]);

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
      onCompile={() => runCompile(false)}
      onRun={runPlay}
      onDebug={() => runCompile(true)}
      isCompiled={isCompiled}
      compileStatus={compileStatus}
      detectedInputs={detectedInputs}
      inputOverrides={inputOverrides}
      matrixOverrides={matrixOverrides}
      onOverrideChange={(name, values) =>
        setInputOverrides(prev => ({ ...prev, [name]: values }))
      }
      onMatrixOverrideChange={(name, rows) =>
        setMatrixOverrides(prev => ({ ...prev, [name]: rows }))
      }
    />
  );

  const currentIndex = usePlaybackStore((s) => s.currentIndex);

  // Active line: always track current step during playback (not just debug mode)
  const activeLine = steps[currentIndex]?.lineRef?.line ?? (isDebugMode ? engineRef.currentStep?.lineRef?.line : undefined);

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
          <ScenePanel outputLines={Array.from(outputLines)}>
            <PlaybackControls engineRef={engineRef} />
            <div className="floating-playback-bar__divider" />
            <SpeedControl engineRef={engineRef} />
          </ScenePanel>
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
