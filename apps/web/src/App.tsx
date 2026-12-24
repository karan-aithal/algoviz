import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Entry } from "@algoviz/core/models/Entry";
import { AppLayout } from "./components/layout/AppLayout";
import { ActivityBar, type ActivityView } from "./components/layout/ActivityBar";
import { ExplorerPanel } from "./components/layout/ExplorerPanel";
import { SearchPanel } from "./components/layout/SearchPanel";
import { SettingsModal } from "./components/common/SettingsModal";
import { ProfilePage } from "./components/workspace/ProfilePage";
import { RightSidebar } from "./components/layout/RightSidebar";
import { TopBarActions } from "./components/layout/TopBarActions";
import { EditorInputs } from "./components/panels/EditorInputs";
import { BottomDock } from "./components/layout/BottomDock";
import { StatusBar } from "./components/layout/StatusBar";
import { PlaybackControls } from "./components/controls/PlaybackControls";
import { SpeedControl } from "./components/controls/SpeedControl";
import { CodeEditor } from "./components/panels/CodeEditor";
import { ErrorPanel } from "./components/panels/ErrorPanel";
import { StatisticsPanel } from "./components/panels/StatisticsPanel";
import { TimelinePanel } from "./components/panels/TimelinePanel";
import { ScenePanel } from "./components/renderers/ScenePanel";
import { usePlaybackStore } from "./store/usePlaybackStore";
import { useFileStore } from "./store/useFileStore";
import { useAlgorithmStore } from "./store/useAlgorithmStore";
import { useWorkspaceStore } from "./store/useWorkspaceStore";
import { useEngineBridge } from "./hooks/useEngineBridge";
import type { CompileError, DetectedInput } from "./services/CppCompilerService";
import { visualize } from "./services/trace/visualize";
import { fetchGuess, stopGuess } from "./services/trace/explain";
import { onlyHelpers } from "./services/trace/recognize";
import type { OnMount } from "@monaco-editor/react";
import "./styles/App.scss";

// Fallback array used when the user hasn't typed one and the code has no
// main() to auto-detect inputs from — keeps custom class-based snippets from
// silently producing zero viz steps on an empty array.
const DEFAULT_INPUT_ARRAY = "5, 2, 8, 1, 9, 3";

// Parse comma-separated numbers like "4, 2, 7, 1" → Entry[]
function parseInputArray(raw: string): Entry<number>[] {
  return raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter((s) => /^-?\d+$/.test(s))
    .map((s, i) => ({ id: `n${i}`, value: parseInt(s, 10) }));
}

export function App({ banner }: { banner?: ReactNode } = {}) {
  const steps    = usePlaybackStore((s) => s.steps);
  const setSteps = usePlaybackStore((s) => s.setSteps);

  const files        = useFileStore((s) => s.files);
  const activeFileId = useFileStore((s) => s.activeFileId);
  const openFile     = useFileStore((s) => s.openFile);
  const updateFile   = useFileStore((s) => s.updateFile);
  const activeFile   = files.find((f) => f.id === activeFileId) ?? files[0];

  // null = sidebar collapsed; clicking the active view's icon toggles it (VS Code behaviour)
  const [activeView, setActiveView] = useState<ActivityView | null>("explorer");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  // Line to jump to once the target file's editor instance has (re)mounted —
  // switching files remounts CodeEditor (key={fileId}), so a same-tick
  // jumpToLine call would still be pointed at the old editor.
  const [pendingJumpLine, setPendingJumpLine] = useState<number | null>(null);

  const setSelectedAlgo = useAlgorithmStore((s) => s.setSelected);
  const setFindings = useAlgorithmStore((s) => s.setFindings);
  const setGuess = useAlgorithmStore((s) => s.setGuess);

  // A public workspace you don't own is viewable and runnable, but not editable.
  // Outside a workspace route (no id loaded) editing is always allowed.
  const workspaceId = useWorkspaceStore((s) => s.id);
  const isOwner = useWorkspaceStore((s) => s.isOwner);
  const readOnly = workspaceId !== null && !isOwner;

  const [compileErrors, setCompileErrors] = useState<CompileError[]>([]);
  const [inputArrayRaw, setInputArrayRaw] = useState("");
  const [isDebugMode, setIsDebugMode]     = useState(false);
  const [compileStatus, setCompileStatus] = useState<"idle" | "ok" | "error">("idle");
  const [detectedInputs, setDetectedInputs] = useState<DetectedInput[]>([]);
  const [hasArrayInput, setHasArrayInput] = useState(true);
  const [inputOverrides, setInputOverrides] = useState<Record<string, number[]>>({});
  const [matrixOverrides, setMatrixOverrides] = useState<Record<string, number[][]>>({});
  const [stringOverrides, setStringOverrides] = useState<Record<string, string>>({});
  const [isCompiled, setIsCompiled] = useState(false);
  const outputLines = usePlaybackStore((s) => s.outputLines);

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const engineRef = useEngineBridge(steps);

  // A run takes a moment; bumping this discards results that are now stale
  const runId = useRef(0);
  const [busy, setBusy] = useState(false);
  const cancelRun = useCallback(() => {
    runId.current++;
    setBusy(false);
  }, []);

  // Switching files invalidates the previous file's required-input UI (detected
  // vars/matrix shape are per-source-file) — clear it so a stale file's input
  // fields don't linger until the new file happens to share a var name.
  const [shownFileId, setShownFileId] = useState(activeFileId);
  if (shownFileId !== activeFileId) {
    setShownFileId(activeFileId);
    setDetectedInputs([]);
    setInputOverrides({});
    setMatrixOverrides({});
    setStringOverrides({});
    setInputArrayRaw("");
    setHasArrayInput(true);
    setIsCompiled(false);
    setCompileStatus("idle");
    setCompileErrors([]);
    setBusy(false);
  }
  useEffect(() => {
    runId.current++;
    stopGuess();
    setFindings([]); // they belong to the previous file
  }, [activeFileId, setFindings]);

  // Global playback shortcuts: ← → step, space play/pause, r restart
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (steps.length === 0) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], .monaco-editor")) return;
      switch (e.key) {
        case "ArrowLeft":  e.preventDefault(); engineRef.prev(); break;
        case "ArrowRight": e.preventDefault(); engineRef.next(); break;
        case " ":          e.preventDefault(); if (engineRef.isPlaying) engineRef.pause(); else engineRef.play(); break;
        case "r": case "R": e.preventDefault(); engineRef.restart(); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps.length, engineRef]);

  // ── Compile (parse + generate steps) ─────────────────────────────────────

  const runCompile = useCallback(async (debugMode: boolean, autoPlay = false) => {
    if (!activeFile) return;
    let effectiveInputArrayRaw = inputArrayRaw;
    if (!effectiveInputArrayRaw.trim()) {
      effectiveInputArrayRaw = DEFAULT_INPUT_ARRAY;
      setInputArrayRaw(DEFAULT_INPUT_ARRAY);
    }
    const inputEntries = parseInputArray(effectiveInputArrayRaw);

    // Always pass current overrides so recompiling with new values works
    const effectiveOverrides = Object.keys(inputOverrides).length > 0 ? inputOverrides : undefined;
    const effectiveMatrixOverrides = Object.keys(matrixOverrides).length > 0 ? matrixOverrides : undefined;
    const effectiveStringOverrides = Object.keys(stringOverrides).length > 0 ? stringOverrides : undefined;
    const args = [activeFile.content, inputEntries, effectiveOverrides, effectiveMatrixOverrides, effectiveStringOverrides] as const;
    const id = ++runId.current;
    setBusy(true);
    let result = await visualize(...args);
    if (id !== runId.current) return;
    setBusy(false);
    if (!result) {
      // no local tracer: fall back to the in-browser engine, and say so
      const { CppCompilerService } = await import("./services/CppCompilerService");
      if (id !== runId.current) return;
      result = new CppCompilerService().compile(...args);
      result.errors = [...result.errors, {
        line: 1, col: 1, severity: "warning",
        message: "Local tracer unavailable: using the built-in engine, which supports only part of C++.",
      }];
    }
    setCompileErrors(result.errors);

    const detected = result.detectedInputs ?? [];
    setDetectedInputs(detected);
    // the tracer ran and no rule named the main technique: ask the local model, without waiting
    const found = result.findings;
    const ask = result.ok && found !== undefined && onlyHelpers(found);
    setFindings(result.findings ?? [], result.uses, ask);
    if (ask) {
      void fetchGuess(activeFile.content, found.map((f) => f.name)).then((guess) => { if (id === runId.current) setGuess(guess ?? null); });
    }
    setHasArrayInput(result.hasArrayInput ?? true);
    const detectedNames = new Set(detected.map((di) => di.name));
    // Seed overrides for newly-detected vars not yet overridden (don't clobber
    // values the user already typed), and drop overrides for vars that no
    // longer exist in this compile's detection (stale from a prior file/edit).
    setInputOverrides(prev => {
      const updated: Record<string, number[]> = {};
      for (const [name, values] of Object.entries(prev)) {
        if (detectedNames.has(name)) updated[name] = values;
      }
      for (const di of detected) {
        if (di.kind !== "matrix" && !(di.name in updated) && di.values.length > 0) {
          updated[di.name] = di.values;
        }
      }
      return updated;
    });
    setMatrixOverrides(prev => {
      const updated: Record<string, number[][]> = {};
      for (const [name, rows] of Object.entries(prev)) {
        if (detectedNames.has(name)) updated[name] = rows;
      }
      for (const di of detected) {
        if (di.kind === "matrix" && !(di.name in updated) && di.rows && di.rows.length > 0) {
          updated[di.name] = di.rows;
        }
      }
      return updated;
    });
    setStringOverrides(prev => {
      const updated: Record<string, string> = {};
      for (const [name, text] of Object.entries(prev)) {
        if (detectedNames.has(name)) updated[name] = text;
      }
      for (const di of detected) {
        if (di.kind === "string" && !(di.name in updated) && di.text) {
          updated[di.name] = di.text;
        }
      }
      return updated;
    });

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
  }, [activeFile, inputArrayRaw, inputOverrides, matrixOverrides, stringOverrides, setSteps, engineRef, setSelectedAlgo, setFindings, setGuess]);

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

  // Search-result navigation: same file → jump immediately; different file →
  // switch active file and defer the jump to onEditorMount (see pendingJumpLine).
  const jumpToSearchHit = useCallback((fileId: string, line: number) => {
    if (fileId === activeFileId) {
      jumpToLine(line);
    } else {
      setPendingJumpLine(line);
      openFile(fileId);
    }
  }, [activeFileId, jumpToLine, openFile]);

  // ── Top bar action wiring ──────────────────────────────────────────────────

  const topBarActions = (
    <TopBarActions
      onCompile={() => runCompile(false)}
      onRun={runPlay}
      onDebug={() => runCompile(true)}
      onSearch={() => setActiveView("search")}
      isCompiled={isCompiled}
      compileStatus={compileStatus}
      busy={busy}
    />
  );

  const editorInputs = (
    <EditorInputs
      inputArrayRaw={inputArrayRaw}
      onInputArrayChange={setInputArrayRaw}
      isCompiled={isCompiled}
      hasArrayInput={hasArrayInput}
      detectedInputs={detectedInputs}
      inputOverrides={inputOverrides}
      matrixOverrides={matrixOverrides}
      stringOverrides={stringOverrides}
      onOverrideChange={(name: string, values: number[]) =>
        setInputOverrides(prev => ({ ...prev, [name]: values }))
      }
      onMatrixOverrideChange={(name: string, rows: number[][]) =>
        setMatrixOverrides(prev => ({ ...prev, [name]: rows }))
      }
      onStringOverrideChange={(name: string, text: string) =>
        setStringOverrides(prev => ({ ...prev, [name]: text }))
      }
    />
  );

  const currentIndex = usePlaybackStore((s) => s.currentIndex);

  // Active line: always track current step during playback (not just debug mode)
  const activeLine = steps[currentIndex]?.lineRef?.line ?? (isDebugMode ? engineRef.currentStep?.lineRef?.line : undefined);

  return (
    <>
      <AppLayout
        topBarCenter={banner}
        topBarActions={topBarActions}
        activityBar={
          <ActivityBar
            activeView={activeView}
            onSelectView={(v) => setActiveView((cur) => (cur === v ? null : v))}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenProfile={() => setProfileOpen(true)}
          />
        }
        explorer={
          activeView === null ? undefined
            : activeView === "search" ? <SearchPanel onJumpToFile={jumpToSearchHit} />
            : <ExplorerPanel />
        }
        editor={
          activeFile ? (
            <CodeEditor
              key={activeFile.id}
              fileId={activeFile.id}
              content={activeFile.content}
              language="cpp"
              activeLine={activeLine}
              readOnly={readOnly}
              onChange={(c) => {
                updateFile(activeFile.id, c);
                cancelRun();
                setCompileStatus("idle");
                setCompileErrors([]);
              }}
              onEditorMount={(ed) => {
                editorRef.current = ed;
                if (pendingJumpLine != null) {
                  jumpToLine(pendingJumpLine);
                  setPendingJumpLine(null);
                }
              }}
            />
          ) : null
        }
        editorInputs={editorInputs}
        canvas={
          <ScenePanel outputLines={Array.from(outputLines)}>
            <PlaybackControls engineRef={engineRef} />
            <div className="floating-playback-bar__divider" />
            <SpeedControl engineRef={engineRef} />
          </ScenePanel>
        }
        inspector={<RightSidebar />}
        bottomDock={
          <BottomDock
            timeline={<TimelinePanel engineRef={engineRef} />}
            statistics={<StatisticsPanel />}
            liveStats={<StatisticsPanel />}
            errors={<ErrorPanel errors={compileErrors} onJumpToLine={jumpToLine} />}
            errorCount={compileErrors.filter((e) => e.severity === "error").length}
            console={outputLines.length > 0 ? <pre className="bottom-dock__console">{outputLines.join("\n")}</pre> : undefined}
          />
        }
        statusBar={<StatusBar />}
      />
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      {profileOpen && <ProfilePage overlay onClose={() => setProfileOpen(false)} />}
    </>
  );
}
