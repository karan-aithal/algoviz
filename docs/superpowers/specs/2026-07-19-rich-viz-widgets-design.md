# Rich Visualization Widgets — codedive viz-panel Parity

**Date:** 2026-07-19
**Status:** Approved by user
**Reference:** `codediveUI/*.html` viz-panel anatomy (mined from 20 problem pages); prior reskin spec `2026-07-18-codedive-ui-reskin-design.md` (tokens reused).

## Goal

Bring codedive.in's per-problem visualization richness (Arrays & Hashing, Two Pointers,
Sliding Window) into AlgoViz's generic Step pipeline. Renderer stays algorithm-ignorant:
all semantics travel as data on `Step`. Two delivery phases:

- **Plan A** — viz hint model + renderer widget kit + built-in algorithms emit hints + keyboard shortcuts.
- **Plan B** — C++ interpreter infers hints from uploaded code (heuristics + `// @viz` annotation override).

## Decisions (user-approved)

1. Generic widget vocabulary, not per-problem components. Renderer reads only Step data.
2. C++ uploads drive the same widgets (Plan B), via name heuristics with comment-annotation override.
3. All widget groups in scope: core frame, hashing kit, SVG charts, boards.
4. Keyboard shortcuts (← → space r) included; no command palette.
5. SCSS only, existing codedive tokens (`$bg, $bg-1, $bg-2, $fg, $fg-dim, $accent, $green, $yellow, $red, $blue, $color-border`).

## codedive viz-panel inventory (what we're replicating)

- **Frame:** thin amber step-progress strip; operation caption box (mono text, border
  color-coded by op kind); aggregates footer (`max length 0`); kbd hints in header.
- **Array/string:** cells with value + dim index; pointer chips above cells, colored by
  role (LEFT blue `#3080ff`, RIGHT sky `#00a5ef`); window wrapper (accent border) with
  outside-window cells dimmed; header line like `nums · target = 9`.
- **Hashing:** set/map chip panel (`seen · num → index`, italic `{}` when empty);
  frequency cards `A 1/1` with satisfied=green state + `HAVE: 1 / NEED: 3` badge;
  computation trace chips (`1² + 9² = 82`).
- **Structures:** monotonic deque chips (value + `idx n` sub-label) + output row;
  SVG bar chart (bars, L/R axis ticks + labels, translucent blue area/water overlay,
  dashed level line, value labels on active bars); board grid (9×9 sudoku with 3×3
  box overlay, ring on scanned cell, amber wash on scanned row/col/box, visited wash);
  point lattice (N-col coordinate grid).

## Architecture

### Data model: `Step.viz` hints (packages/core)

One new optional field on `Step` — no changes to existing fields, no new Snapshot union
members. Raw data keeps riding its existing channels (`dsSnapshot`, `variables.__hashmaps__`,
`__namedArrays__`, `__matrix2D__`, `__matrixParams__`); `viz` adds the *semantics*:

```ts
// packages/core/src/models/VizHints.ts
export type PointerRole = "left" | "right" | "i" | "j" | "k" | "slow" | "fast" | "mid";
export type CaptionKind = "info" | "expand" | "shrink" | "hit" | "miss" | "error";

export interface WindowRegion {
  readonly kind: "window";
  readonly target: string;        // array/string name ("array" = primary dsSnapshot)
  readonly fromIndex: number;
  readonly toIndex: number;       // inclusive
  readonly dimOutside: boolean;
}

export interface WidgetHint {
  readonly target: string;        // variable name in existing data channels
  readonly kind: "freqmap" | "set" | "deque" | "trace" | "chart" | "board";
  // freqmap: needTarget = name of second map holding required counts (HAVE/NEED derived)
  readonly needTarget?: string;
  // chart: overlays computed per step
  readonly overlays?: readonly { kind: "area" | "level"; fromIndex: number; toIndex: number; value: number }[];
  // trace: inline items (small, per-step)
  readonly items?: readonly { text: string; emphasis?: boolean }[];
  // board: box overlay size (3 for sudoku); rows/cols implied by matrix data
  readonly boxSize?: number;
}

export interface VizHints {
  readonly version: 1;
  readonly headerText?: string;                          // "nums · target = 9"
  readonly captionKind?: CaptionKind;                    // colors caption box; text = Step.message
  readonly regions?: readonly WindowRegion[];
  readonly aggregates?: Readonly<Record<string, string | number>>; // footer counters
  readonly pointerRoles?: Readonly<Record<string, PointerRole>>;   // pointer label → role
  readonly widgets?: readonly WidgetHint[];
}
```

`Step` gains `readonly viz?: VizHints`. Absent `viz` = current rendering, unchanged.

Role→color map (renderer constant): left/slow=`$blue #3080ff`, right/fast=sky `#00a5ef`,
i/j/k/mid=`$accent`. Unknown labels keep current accent styling.

### Renderer widget kit (apps/web SceneRendererHost + ScenePanel)

All widgets read Step data + `viz` only:

| Widget | Trigger | Renders |
|---|---|---|
| Caption box | `step.message` non-empty | Above canvas, mono text, left border colored by `captionKind` (info=border, expand=sky, shrink=yellow, hit=green, miss/error=red) |
| Progress strip | steps.length > 0 | 2px amber bar, width = currentIndex/(steps-1), top of ScenePanel content |
| Aggregates footer | `viz.aggregates` | `label value` pairs, dim mono label + fg value, bottom of canvas area |
| ArrayWidget v2 | existing + `viz` | header line (`viz.headerText`), pointer chips (colored by role, rendered in stable slot row above values), window wrapper + dim-outside from `regions` |
| FreqCardsWidget | hint kind `freqmap` | per-key card `K count/need`; count≥need = green border+wash; HAVE/NEED badge when `needTarget` set |
| SetChipsWidget | hint kind `set` | label `name · type`, chips row, italic `{}` empty state |
| DequeWidget | hint kind `deque` | chips value + `idx n` sub-label |
| TraceWidget | hint kind `trace` | chip sequence from `items`, emphasis = accent |
| ChartWidget | hint kind `chart` | SVG bars from named array; pointer ticks + labels under axis; `area` overlay = translucent blue rect between fromIndex/toIndex at value height; `level` = dashed line; active bars amber |
| BoardWidget | hint kind `board` | matrix as square grid; `boxSize` overlay borders; highlights map to ring (active), amber wash (compare), visited wash (visited/sorted) |

Widget hint resolution: a data channel entry claimed by a `WidgetHint` renders via that
widget INSTEAD of its default (HashMapWidget/ArrayWidget/MatrixWidget); unclaimed
entries render as today.

### Keyboard shortcuts (apps/web)

Global `keydown` on window (App level, active when steps exist, ignored when focus is in
Monaco/input/textarea/select): `ArrowLeft`=prev, `ArrowRight`=next, `Space`=play/pause
toggle, `r`=restart. Hint text `← → space r` in ScenePanel header, 10px mono `$fg-dim`.

### Plan A emission — built-in algorithms

Existing built-ins gain `viz` hints via a small helper (`buildViz()` in the runner or
per-algorithm). Representative coverage:

- `hashmap/two-sum`: set hint on `seen` map (chips `num → index`), headerText
  `nums · target = N`, captionKind hit on match.
- `array/sliding-window`: window region + dim-outside, left/right pointer roles,
  aggregates `max ...`.
- `array/binary-search`: pointer roles left/right/mid, region kind window (search space),
  captionKind shrink on bound move, hit on found.
- `hashmap/group-anagrams`, `top-k-frequent`: freqmap hints on their count maps.
- `hashset/longest-consecutive`, `dedup`, `intersection`: set hints.
- `array/kadane`: aggregates (`max sum`), window region for current subarray.

Exact list refined in the plan; any built-in without hints renders as before.

### Plan B emission — C++ interpreter (packages/parser CppInterpreter)

At each step emission, interpreter attaches `viz` computed from:

**Heuristics (in priority order):**
1. Two int index vars named (`left`,`right`) | (`l`,`r`) | (`lo`,`hi`) | (`start`,`end`),
   both used to index the same array/string → window region (fromIndex=leftVar,
   toIndex=rightVar, dimOutside=true) + pointerRoles left/right.
2. Var named `slow`/`fast` → pointer roles.
3. Hashmap written only via `++`/`+= 1` on subscript → freqmap hint. If two such maps
   and one is built once from a parameter then only read → it becomes `needTarget`.
4. Hashset (or map used as set) named `seen`|`visited`|`used` (or any hashset) → set hint.
5. Scalar vars matching `max*`|`min*`|`best`|`res`|`result`|`count`|`ans` → aggregates.
6. `vector<vector<>>` param with equal row lengths ≥ 3 → board hint (boxSize=3 when 9×9).

**Annotation override (wins over heuristics), parsed from comments:**
```cpp
// @viz window left right          — window from two vars
// @viz freq counts need=needMap   — freqmap with needTarget
// @viz set seen
// @viz pointer left=left right=right
// @viz chart height               — named array renders as bar chart
// @viz board grid box=3
// @viz aggregate maxLen maxArea   — scalars pinned to footer
// @viz off                        — suppress all heuristics for the file
```
Unknown/malformed `@viz` directives: ignored with a console warning, never an error.
Heuristics are conservative: on ambiguity (two candidate window pairs), emit nothing
rather than guess.

## Constraints

- Renderer/React never import algorithm or parser internals (existing rule; `viz` is data).
- All additions optional + versioned (`VizHints.version: 1`); old steps render unchanged.
- No new runtime dependencies. SVG hand-rolled like RecursionTreeWidget.
- No Tailwind; SCSS with existing tokens.
- Parser only walks AST — annotations read from comment tokens, never executed.

## Error handling

- Hint referencing missing target/var → widget skipped silently (renderer guards).
- Window indices out of range → clamped to [0, len-1].
- Heuristic conflicts → no hint (conservative default).
- `@viz` parse errors → warn + ignore.

## Testing

No test framework (project constraint). Each plan task verifies via `pnpm build` +
manual `pnpm dev` checks named per task. Plan B adds one runnable check file
(`packages/parser/src/__verify__/` pattern already exists in algorithms package) executed
with `tsx`/`node` if the repo already supports it — otherwise manual paste-code checks
listed per task.

## Out of scope

- Command palette (⌘K), heat-map toggle, per-problem bespoke components.
- New built-in algorithms (only hint emission on existing ones).
- Point-lattice board for detect-squares style problems beyond generic BoardWidget
  (board covers grid data; lattice-specific axes deferred).
- Light theme.
