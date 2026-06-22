# AlgoViz — Complete Phased Build Prompt

## Context
Monorepo: pnpm + Turborepo + TypeScript + React/Vite + SCSS. Architecture frozen (see Repository Tree + Pipeline below). Build BubbleSort vertical slice first, then expand. SOLID, plugin-based, event-driven, renderer-independent, language-independent.

---

## Architecture (frozen)

```
Built-in Algorithms / Uploaded C++ / Community Plugins
        ↓
RuntimeFactory → RuntimeCollection (Array/Stack/Queue/HashMap/HashSet)
        ↓
OperationExecutor → StatisticsCollector / VariableStore / CallStack
        ↓
StepBuilder → Step[]
        ↓
ExecutionEngine (rAF) → Typed EventBus → Zustand
        ↓
SceneBuilder → Scene Graph → Renderer (SVG → rough.js → Canvas) → React UI
```

C++ upload: Tree-sitter → AST → AST Walker → RuntimeOperation[] → same pipeline.

## Hard Constraints
- No Tailwind. No tests for now. No paid APIs. Offline capable.
- Uploaded code: C++ only, explicit subset (defined Phase 0).
- Shared runtime pipeline for built-in algos AND uploaded C++.
- Algorithms never mutate collections directly, never build Step[] directly.
- Renderer knows nothing about algorithms/snapshots. React knows nothing about runtime internals.
- EventBus decouples all layers.
- Parser only walks AST — never executes/evals C++.

---

## PHASE 0 — Contracts & Docs (before any engine code)

- `SUPPORTED_CPP_SUBSET.md`: whitelist syntax + STL (vector/map/set/stack/queue only; no templates, no multi-file, no pointers-to-pointers, no manual memory mgmt).
- `IAlgorithmDescriptor`: `{name, complexity:{time,space}, supportedDS, supportsRecursion}`.
- `IPlugin` + `PluginManager` contract: register hook into RuntimeFactory + algorithm registry.
- `IExporter` interface stub (gif/video/png implement later).
- Snapshot discriminated unions: add `version` field per snapshot type from day one.
- Step model: add `StepAction` variant `ErrorOccurred`; add `Step.isBreakpoint` flag.
- Collections use `{id, value}` pairs — never raw index as identity (needed for morph animations on swap/insert/delete).
- VariableStore entries scoped to CallStack frame ID, not global.
- Define abort/cancellation contract: max-step-count guard + abort signal in OperationExecutor (infinite-loop protection for uploaded code).

**Deliverable**: all contracts/interfaces + subset doc committed, zero implementation yet.

---

## PHASE 1 — packages/shared + packages/core/models

- shared/: constants, enums (Complexity, Language, Direction), errors (AlgorithmNotFoundError, InvalidOperationError, InvalidSnapshotError, CommandHandlerNotFoundError), types (Id, Nullable, Dictionary, DeepReadonly).
- core/models/: Step.ts, Pointer.ts, Highlight.ts, SourceLocation.ts, actions/ (incl. ErrorOccurred variant), highlights/, pointers/, snapshots/ (versioned discriminated unions).
- Step shape carries: `{stepId, lineRef, dsSnapshot, pointers, highlight, message, isBreakpoint, runningStats}` — runningStats duplicated per-step (cheap counters) so scrubbing doesn't require replay from step 0.

**Deliverable**: fully typed model layer, no runtime logic yet.

---

## PHASE 2 — packages/core/events + engine

- EventMap split per domain (playback events, engine events, algorithm events, error events) → merged via intersection type. Avoids one bloated file.
- Typed EventBus + EngineEventBus.
- ExecutionEngine: rAF + delta accumulator playback, Command Handler pattern, breakpoint pause-on-flag support, abort signal wiring.
- engine/context, state, commands, handlers, registry, services folders populated minimally for BubbleSort needs only — no speculative abstractions.

**Deliverable**: engine can play/pause/step/scrub a hardcoded Step[] array (dummy data), breakpoints pause playback.

---

## PHASE 3 — packages/core/runtime

- RuntimeCollection per DS (array/stack/queue/hashmap/hashset) — each validates its own operation invariants internally (bounds, type) before mutation. Throws InvalidOperationError on violation — caught by OperationExecutor, mapped to ErrorOccurred step.
- OperationExecutor: sole mutator, applies RuntimeOperation → delegates validation to target collection, enforces max-step-count guard.
- StatisticsCollector, VariableStore (frame-scoped via CallStack), CallStack.
- StepBuilder: generic, takes Operation + collection state + CallStack → emits Step. No algo-specific branching inside — variation lives in StepAction discriminants only. Stub `StepBuilder.merge()` for future step-compaction.
- RuntimeFactory: constructs correct RuntimeCollection per DS type.

**Deliverable**: runtime layer can execute a manually-scripted operation list (array swap/compare ops) → produces valid Step[] with error path tested (force an OOB op → confirm ErrorOccurred step emitted, no crash).

---

## PHASE 4 — packages/algorithms (BubbleSort vertical slice)

- Implement BubbleSort using IAlgorithmDescriptor + emits RuntimeOperation[] only (never touches Step[] or array directly).
- Wire through full pipeline: Algorithm → Operation → Executor → Collection → StepBuilder → Step[] → Engine → EventBus.
- Confirm end-to-end: BubbleSort produces correct Step[] sequence, playable via engine (play/pause/step/breakpoint), recursion-depth not relevant here but CallStack wiring confirmed unused-safely.

**Deliverable**: BubbleSort fully working headless (no UI yet) — verified via console/log output of Step[] sequence.

---

## PHASE 5 — packages/scene + packages/renderer

- SceneBuilder consumes Step → Scene Graph (DS-agnostic nodes: boxes, pointers, arrows, highlights).
- Scene nodes keyed by collection element `id` (not index) — enables morph/move animation on swap/insert/delete.
- Renderer: generic, consumes Scene only. SVG primitives first, rough.js sketch styling layered after baseline render confirmed.
- No Excalifont/full sketch polish yet — function over form, placeholder visuals acceptable.

**Deliverable**: BubbleSort renders visually — boxes update per step, swap highlighted, pointers shown.

---

## PHASE 6 — apps/web (UI shell)

- Zustand stores: usePlaybackStore, useAlgorithmStore.
- Components: AlgorithmPicker, PlaybackControls, SpeedControl, CodePanel (line highlight sync), StatisticsPanel, TimelinePanel (scrubbing + breakpoint markers), VariablesPanel (frame-scoped vars from VariableStore), SceneRendererHost.
- React layer talks only to Zustand + EventBus — zero runtime internals imported into apps/web.

**Deliverable**: full interactive BubbleSort demo in browser — pick algo, play/pause/scrub, see code+variables+stats sync live.

---

## PHASE 7 — Expand Algorithm Coverage

- Add remaining Array algos (Selection, Insertion, Merge, Quick, Heap, Binary/Linear Search, Two-Pointer, Sliding Window, Kadane's, Dutch Flag, Rotate, Prefix Sum, Cyclic Sort).
- Add Stack, Queue, HashMap, HashSet algos (per original list, 10-15 each).
- Confirm CallStack + frame-scoped VariableStore correctly visualize recursive algos (QuickSort, MergeSort) — recursion depth shown in Step/UI.
- Validate plugin registration path using IPlugin contract from Phase 0 — at least one algo added "as if" a community plugin, to prove extensibility before moving on.

**Deliverable**: all built-in algos visualized, recursion handled correctly, plugin path proven.

---

## PHASE 8 — C++ Upload Pipeline

- packages/parser: tree-sitter-cpp WASM integration, restricted to SUPPORTED_CPP_SUBSET.md.
- AST Walker: maps whitelisted constructs (loops, conditionals, STL vector/map/set/stack/queue calls, recursion) → RuntimeOperation[].
- Sandboxing confirmed: parser only walks AST, never executes uploaded code.
- Abort path tested: uploaded infinite loop → max-step-count guard triggers, ErrorOccurred/terminated step shown, no tab freeze.
- Error states (OOB, div-by-zero if applicable, unsupported syntax) surfaced via ErrorOccurred StepAction with clear message.

**Deliverable**: user uploads C++ implementing e.g. BubbleSort or HashMap insert → same visualizer pipeline renders it, identical UX to built-in algos.

---

## PHASE 9 — Visual Polish (Excalidraw style)

- Layer rough.js sketchy rendering over existing SVG primitives.
- Excalifont integration.
- Color-code states: compare=yellow, swap=red, sorted/visited=green, active=blue outline.
- Hand-drawn pointer arrows (i, j, left, right, head, tail, etc).

**Deliverable**: visual style matches Excalidraw aesthetic across all algos.

---

## PHASE 10 — Scale & Extend

- Desktop app (Tauri) wrapper — enables optional Ollama local-LLM fallback for ambiguous C++ parsing patterns AST can't resolve cleanly (desktop-only, never web).
- Export package: implement IExporter for GIF/video/PNG using Phase 0 stub.
- Step diffing/compaction via StepBuilder.merge() if perf becomes issue at scale (1000+ element collections) — only if needed, not preemptive.
- Community plugin marketplace path (optional, future).

**Deliverable**: desktop parity, export working, perf validated at scale.

---

## Cross-Phase Rules (apply throughout)
- No giant switch statements — Command/Strategy pattern only.
- No speculative abstractions — build for current phase's actual need.
- Every new algo/DS/plugin added via registry, zero core-engine edits.
- Every runtime error path must terminate in a visible ErrorOccurred step — never silent failure, never crash.
- Renderer/React layers must remain ignorant of algorithm + parsing internals at all times — verify this isn't violated at end of each phase.
