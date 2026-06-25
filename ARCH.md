Based on the codebase structure and what's implemented across all packages, here's the full feature inventory:

---

## AlgoViz — Feature List

### Core Visualizer (Fully Working)
- **BubbleSort visualization** — bar chart updates step-by-step with the array `[4, 2, 7, 1]` sorting to `[1, 2, 4, 7]`
- **Step-by-step execution** — forward, backward, restart, and click-to-seek on any step
- **Auto-play / Pause** — `setTimeout`-based loop advances steps automatically at configurable speed
- **Speed control** — 0.25×, 0.5×, 1×, 2×, 4× playback speeds
- **Code panel with line sync** — highlights the exact source line executing (line 9 = compare, line 13 = swap)
- **Bar chart renderer** — bars scale dynamically to container height via `ResizeObserver`
- **Highlight colors** — yellow (compare), red (swap), green (sorted), blue outline (active), dark red (error)
- **Pointer labels** — `j` and `j+1` arrows pinned to the relevant bars per step

### Panels & Inspection
- **Timeline panel** — scrollable list of all 10 steps with descriptive labels like `"Compare 4, 2"`, `"Swap 7, 1"`; click any row to jump to that step
- **Statistics panel** — live counters: Comparisons, Swaps, Inserts, Deletes — all update per step via `runningStats`
- **Variables panel** — shows loop variables `i` and `j` per step, tracked via `ctx.setVar()` in BubbleSort
- **Code panel** — syntax-highlighted pseudocode with active line indicator
- **Inspector panel** — algorithm description, Big-O complexity (time best/avg/worst, space), pseudocode steps
- **Console tab** — stub (shows "No console output")
- **Call Stack tab** — stub (shows "No active call stack")

### UI Shell
- **VS Code–style layout** — Activity Bar, Explorer sidebar, Editor + Canvas split, Inspector sidebar, Bottom Dock, Status Bar
- **Explorer panel** — file tree showing `bubble_sort.cpp` under `sorting/` folder; clicking selects algorithm
- **Top bar selectors** — Algorithm dropdown (BubbleSort), Data Structure dropdown (Array, Linked List)
- **Top bar actions** — Build and Debug buttons (wired to UI, backend stubs)
- **Floating playback bar** — pill-shaped overlay anchored to bottom-center of the canvas; contains ⏮ ◀ ▶/⏸ ▶| step counter and speed selector
- **Bottom dock tabs** — Timeline, Variables, Statistics, Console, Call Stack
- **Status bar** — bottom strip showing app info

### Data Pipeline (Headless / Backend)
- **`AlgorithmRunner`** — orchestrates the full pipeline: Algorithm → `RuntimeOperation[]` → `OperationExecutor` → `StepBuilder` → `Step[]`
- **`BubbleSort` algorithm** — emits `Compare` and `Swap` operations; never mutates the array directly; uses ID-based element tracking
- **`ArrayCollection`** — validates bounds, applies Swap/Compare/Insert/Delete, returns `ArraySnapshot`
- **`OperationExecutor`** — sole mutator; enforces `maxSteps` guard for infinite-loop protection; maps errors to `ErrorOccurred` steps
- **`StatisticsCollector`** — tracks comparisons, swaps, inserts, deletes; snapshot duplicated per-step (scrub without full replay)
- **`StepBuilder`** — generic; builds `Step` objects with `dsSnapshot`, `pointers`, `highlight`, `runningStats`, `variables`, `lineRef`, `message`
- **`CallStack`** — frame push/pop wired; `setVar()` scopes variables per frame
- **`ExecutionGuard`** — max-step-count protection (infinite loop guard)
- **`RuntimeFactory`** — registry-based; supports array, stack, queue, hashmap, hashset DS types
- **`ExecutionEngine`** — command-handler pattern; Play/Pause/StepForward/StepBackward/Scrub/SetSpeed; delta-accumulator timing loop
- **`EngineEventBus`** — typed singleton; decouples engine from UI via events (`engine:stepChanged`, `playback:play`, `playback:pause`, `engine:complete`, `playback:breakpointHit`)

### State Management
- **`usePlaybackStore`** (Zustand) — `steps`, `currentIndex`, `status`, `speed`
- **`useAlgorithmStore`** (Zustand) — `selectedName`, `availableNames`
- **`useEngineBridge`** hook — bridges `ExecutionEngine` ↔ Zustand; subscribes to engine events; exposes `EngineHandle` to React

### Algorithm Registry (Scaffolded, Not All Wired to UI)
Algorithms exist as stubs or implementations in src:

| Category | Algorithms |
|---|---|
| **Array** | BubbleSort ✅, SelectionSort, InsertionSort, MergeSort, QuickSort, HeapSort, BinarySearch, LinearSearch ✅, SlidingWindow, Kadane, PrefixSum |
| **Stack** | BalancedParentheses, NextGreaterElement, MonotonicStack, StockSpan, LargestRectangle |
| **Queue** | BFS, CircularQueue, SlidingWindowMax, RoundRobin |
| **HashMap** | TwoSum, GroupAnagrams, LRUCache, TopKFrequent |
| **HashSet** | Union, Intersection, LongestConsecutive, DistinctSubarrays, Dedup |

### Plugin System (Scaffolded)
- **`IPlugin` + `PluginManager`** — contract for registering community algorithms into the runtime factory and algorithm registry
- **`AlgorithmRegistry`** + **`AlgorithmPluginContext`** — plugin-aware registry
- **`LinearSearchPlugin`** — example of an algorithm added "as a plugin" to validate the extension path

### Parser Package (Scaffolded)
- **`TreeSitterParser`** — tree-sitter-cpp WASM integration stub
- **`ASTWalker`** + **`ASTToOperationMapper`** — maps whitelisted C++ constructs → `RuntimeOperation[]`
- **`CppUploadPipeline`** — full upload pipeline entry point
- **`ExpressionEvaluator`**, **`ArrayMirror`** — AST evaluation helpers
- **`OllamaParser`** + **`ClangParser`** — alternative parser backends (stubs)

### Scene / Renderer Packages (Built, Not Integrated in UI)
- **`SceneBuilder`** — converts `Step` → `Scene` graph (BoxNodes, PointerNodes, HighlightNodes)
- **`LinearLayoutStrategy`** — positions elements with consistent spacing
- **`SvgRenderer`** + **`RoughRenderer`** — SVG and rough.js sketch-style rendering backends
- **`ExcalidrawTheme`** + **`ColorPalette`** — Excalidraw-style color tokens

---

### What's Stub / Not Yet Wired
| Feature | Status |
|---|---|
| Algorithm picker (switch between algos) | Store exists, no UI selector wired |
| Custom array input | Hardcoded `[4, 2, 7, 1]` |
| Scatter view toggle | Button present, no handler |
| Sorted-bar green highlight | No `MarkSorted` emission in BubbleSort |
| Scene/Renderer abstraction in UI | `SceneRendererHost` uses direct JSX, not `SceneBuilder` |
| Console output capture | Empty stub |
| Call stack visualization | Empty stub |
| C++ file upload | Parser scaffolded, not wired to UI |
| Export (GIF/PNG/video) | Interface stub only |
| Tauri desktop wrapper | Folder scaffolded, no implementation |