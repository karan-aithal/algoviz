# Visualizer Step Animations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every element `SceneRendererHost` renders visibly reacts on step advance — array cells and pointer chips slide (FLIP) to their new position, touched cells pulse, and every other widget (freq cards, set chips, deque chips, trace items, board cells) gets CSS enter/color transitions instead of jump-cutting.

**Architecture:** One new generic FLIP hook (`useFlip`) used twice inside `ArrayWidget` for position-tracked motion (value-cell swaps, pointer-chip moves). A `stepIndex` prop threaded into `ArrayWidget`/`MatrixWidget`/`BoardWidget` drives a tiny keyed flash-overlay span that remounts (and thus replays its CSS pulse) whenever a cell carries a highlight. Everything else is CSS-only: existing stable React keys already mount fresh DOM nodes for genuinely new items, so an `@keyframes` entrance animation plays for free; boolean state flips get an eased `transition`. Spec: `docs/superpowers/specs/2026-07-29-visualizer-step-animations-design.md`.

**Tech Stack:** React 19 + Vite + SCSS (`apps/web/src/styles/variables.scss` tokens), TypeScript strict, Zustand playback store. No new dependencies.

## Global Constraints

- No new npm dependency (rejected View Transitions API pivot; hand-rolled FLIP only).
- No changes to `packages/core` or `packages/parser` — this is `apps/web` rendering only, `Step`/`VizHints` untouched.
- Renderer stays algorithm-ignorant — motion derives only from existing generic fields (`highlight`, stable ids), never algorithm-specific knowledge.
- No exit/removal animations for pointers or array entries that disappear (deliberate scope cut, documented in spec).
- `prefers-reduced-motion: reduce` must collapse all motion added by this feature to ~0ms.
- No test framework in this project (documented precedent: `2026-07-19-rich-viz-widgets-design.md`). Every task: `pnpm build` green + a named manual `pnpm dev` check + commit.
- Exact SCSS tokens available in `apps/web/src/styles/variables.scss`: `$accent` (`#f5a623`), `$transition` (`all 150ms cubic-bezier(0.4, 0, 0.2, 1)`), `$green $yellow $red $blue $color-border $radius`.
- Branch: continue on the current branch (`feat/accounts-workspaces`) — do not create a new branch.

---

### Task 1: `useFlip` hook + array value-cell / pointer-chip slide

**Files:**
- Create: `apps/web/src/hooks/useFlip.ts`
- Modify: `apps/web/src/components/renderers/SceneRendererHost.tsx:1` (import), `:35-113` (`ArrayWidget`), `:570-581` (primary `ArrayWidget` call), `:607-617` (`allArrays` call), `:645-654` (`namedArrays` fallback call)
- Modify: `apps/web/src/styles/SceneRendererHost.scss:277-288` (`&__ptr-chip`)

**Interfaces:**
- Produces: `useFlip(containerRef: React.RefObject<HTMLElement | null>, dep: unknown): void` from `apps/web/src/hooks/useFlip.ts`. Any element with a `data-flip-id="<stable-id>"` attribute inside `containerRef.current` slides from its previous position to its new one whenever `dep` changes and its rect moved.
- Consumes (unchanged from current code): `ArrayWidget` props `label`, `entries`, `highlights`, `pointers`, `headerText`, `region`, `pointerRoles`.
- `ArrayWidget` gains a new required prop `stepIndex: number` — later tasks (Task 2) reuse this same prop, so its name/type must stay exactly `stepIndex: number`.

- [ ] **Step 1: Create `apps/web/src/hooks/useFlip.ts`**

```ts
import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

/**
 * FLIP (First-Last-Invert-Play) position slide for any container whose
 * descendants carry a `data-flip-id` attribute. Rects are keyed by that
 * string id, not DOM node identity — this still works when an element with
 * a given id unmounts from one parent and a same-id element mounts under a
 * different parent on the same render (e.g. a pointer chip moving to a
 * different array cell's slot).
 */
export function useFlip(containerRef: RefObject<HTMLElement | null>, dep: unknown): void {
  const rectsRef = useRef<Map<string, DOMRect>>(new Map());

  useLayoutEffect(() => {
    const container = containerRef.current;
    const prevRects = rectsRef.current;
    const nextRects = new Map<string, DOMRect>();

    if (container) {
      const nodes = container.querySelectorAll<HTMLElement>("[data-flip-id]");
      nodes.forEach((node) => {
        const id = node.dataset.flipId;
        if (!id) return;
        const rect = node.getBoundingClientRect();
        nextRects.set(id, rect);

        const prev = prevRects.get(id);
        if (!prev) return; // new this step — nothing to slide from

        const dx = prev.left - rect.left;
        const dy = prev.top - rect.top;
        if (dx === 0 && dy === 0) return;

        node.style.transition = "none";
        node.style.transform = `translate(${dx}px, ${dy}px)`;
        // Force layout so the browser commits the "from" position before we
        // clear it — otherwise both style writes collapse into one paint
        // and the transition never plays.
        node.getBoundingClientRect();
        node.style.transition = "";
        node.style.transform = "";
      });
    }

    rectsRef.current = nextRects;
  }, [dep]);
}
```

- [ ] **Step 2: Wire into `ArrayWidget` in `SceneRendererHost.tsx`**

Add the import at the top of the file (near the other local imports, after the `usePlaybackStore` import):

```ts
import { useFlip } from "../../hooks/useFlip";
```

Change the `ArrayWidget` function signature (currently `function ArrayWidget({ label, entries, highlights, pointers = [], headerText, region, pointerRoles = {}, }: {...})`) to add `stepIndex`:

```tsx
function ArrayWidget({
  label, entries, highlights, pointers = [], headerText, region, pointerRoles = {}, stepIndex,
}: {
  label: string;
  entries: ArrayEntry[];
  highlights: { targetId: string; kind: string }[];
  pointers?: { label: string; targetId: string }[];
  headerText?: string;
  region?: { fromIndex: number; toIndex: number; dimOutside: boolean };
  pointerRoles?: Record<string, string>;
  stepIndex: number;
}) {
  const from = region ? Math.max(0, Math.min(region.fromIndex, entries.length - 1)) : -1;
  const to   = region ? Math.max(0, Math.min(region.toIndex,   entries.length - 1)) : -1;
  const hasPointers = pointers.length > 0;
  const chipsRowRef = useRef<HTMLDivElement>(null);
  const valuesRowRef = useRef<HTMLDivElement>(null);
  useFlip(chipsRowRef, stepIndex);
  useFlip(valuesRowRef, stepIndex);
  return (
```

`useRef` is already imported at the top of the file (`import { Fragment, useRef, useState, useCallback, useMemo } from "react";`) — no new import needed for it.

Attach the two refs and `data-flip-id` attributes. The chips row currently reads:

```tsx
            {hasPointers && (
              <div className="scene-host__array-chips">
```

Change to:

```tsx
            {hasPointers && (
              <div className="scene-host__array-chips" ref={chipsRowRef}>
```

The chip span currently reads:

```tsx
                        <span
                          key={ptr.label}
                          className={`scene-host__ptr-chip ${ROLE_CLASS[pointerRoles[ptr.label] ?? ""] ?? "scene-host__ptr-chip--accent"}`}
                        >
```

Change to:

```tsx
                        <span
                          key={ptr.label}
                          data-flip-id={ptr.label}
                          className={`scene-host__ptr-chip ${ROLE_CLASS[pointerRoles[ptr.label] ?? ""] ?? "scene-host__ptr-chip--accent"}`}
                        >
```

The values row currently reads:

```tsx
            <div className={`scene-host__array-values${region ? " scene-host__array-values--windowed" : ""}`}>
```

Change to:

```tsx
            <div
              className={`scene-host__array-values${region ? " scene-host__array-values--windowed" : ""}`}
              ref={valuesRowRef}
            >
```

The value cell currently reads:

```tsx
                return (
                  <div key={entry.id} className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}${winClass}`}>
                    <span className="scene-host__array-value">{entry.value}</span>
                  </div>
                );
```

Change to:

```tsx
                return (
                  <div
                    key={entry.id}
                    data-flip-id={entry.id}
                    className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}${winClass}`}
                  >
                    <span className="scene-host__array-value">{entry.value}</span>
                  </div>
                );
```

- [ ] **Step 3: Pass `stepIndex` at every `ArrayWidget` call site**

Three call sites inside the main `SceneRendererHost` component all need `stepIndex={currentIndex}` added (that variable is already in scope — it's read at the top of `SceneRendererHost` via `usePlaybackStore((s) => s.currentIndex)`).

Primary array call (currently ends `pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}`):

```tsx
              <ArrayWidget
                label={(step as any)?.arrayName as string || "array"}
                entries={entries}
                highlights={highlights as { targetId: string; kind: string }[]}
                pointers={pointers as { label: string; targetId: string }[]}
                headerText={step?.viz?.headerText}
                region={step?.viz?.regions?.find(
                  (r) => r.kind === "window" &&
                    (r.target === ((step as any)?.arrayName ?? "array") || r.target === "array")
                )}
                pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
                stepIndex={currentIndex}
              />
```

`allArrays` call:

```tsx
              <ArrayWidget
                key={name}
                label={name}
                entries={arr}
                highlights={[]}
                pointers={[]}
                region={step?.viz?.regions?.find((r) => r.kind === "window" && r.target === name)}
                pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
                stepIndex={currentIndex}
              />
```

`namedArrays` fallback call (the non-chart, non-deque branch):

```tsx
              return (
                <ArrayWidget
                  key={name}
                  label={name}
                  entries={values.map((v, i) => ({ id: `${name}_${i}`, value: v }))}
                  highlights={[]}
                  pointers={[]}
                  region={step?.viz?.regions?.find((r) => r.kind === "window" && r.target === name)}
                  pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
                  stepIndex={currentIndex}
                />
              );
```

- [ ] **Step 4: Add a transform transition to pointer chips**

`.scene-host__array-cell` already has `transition: $transition;` (covers `transform` for the value-cell slide — no change needed there). The pointer chip class has no transition at all yet. In `apps/web/src/styles/SceneRendererHost.scss`, the `&__ptr-chip` block currently reads:

```scss
  &__ptr-chip {
    font-family: $font-code;
    font-size: 10px;
    color: $accent;
    margin-right: $sp-xs;

    &:last-child { margin-right: 0; }

    &--accent { color: $accent; }
    &--blue   { color: $blue; }
    &--sky    { color: #00a5ef; }
  }
```

Add a `transition` line:

```scss
  &__ptr-chip {
    font-family: $font-code;
    font-size: 10px;
    color: $accent;
    margin-right: $sp-xs;
    transition: transform 220ms ease;

    &:last-child { margin-right: 0; }

    &--accent { color: $accent; }
    &--blue   { color: $blue; }
    &--sky    { color: #00a5ef; }
  }
```

- [ ] **Step 5: Build**

```bash
pnpm build
```
Expected: build succeeds, no TypeScript errors (the three `ArrayWidget` call sites and the new prop must type-check).

- [ ] **Step 6: Manual verify**

```bash
pnpm dev
```
Open the app, load/select the built-in **Bubble Sort** algorithm (`packages/algorithms/src/array/bubble-sort/BubbleSort.ts`), run it, and step forward through a few `Swap` steps — the two swapped array cells should visibly slide across to trade positions instead of teleporting. Then load/select **Sliding Window** (`packages/algorithms/src/array/sliding-window`), step forward, and confirm the `left`/`right` pointer chips slide across cells as they move rather than popping in place.

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/hooks/useFlip.ts apps/web/src/components/renderers/SceneRendererHost.tsx apps/web/src/styles/SceneRendererHost.scss
git commit -m "feat(viz): slide array cells and pointer chips on step change (FLIP)"
```

---

### Task 2: Flash-on-touch overlay for array, matrix, and board cells

**Files:**
- Modify: `apps/web/src/components/renderers/SceneRendererHost.tsx` (`ArrayWidget` value cell, `MatrixWidget` signature + cell render, main component's `MatrixWidget`/`BoardWidget` call sites)
- Modify: `apps/web/src/components/renderers/VizWidgets.tsx` (`BoardWidget` signature + cell render)
- Modify: `apps/web/src/styles/SceneRendererHost.scss` (new `.cell-flash` class + `cellFlash` keyframe, `.viz-board__cell` gets `position: relative`)

**Interfaces:**
- Consumes: `stepIndex` prop pattern established in Task 1 (`ArrayWidget` already has it).
- Produces: `MatrixWidget` and `BoardWidget` both gain a new required prop `stepIndex: number`, matching the name/type used by `ArrayWidget`. A shared top-level CSS class `.cell-flash` (no JS component — just a `<span>` with this class) is now the convention for "this cell was touched this step" across all three widgets.

- [ ] **Step 1: Flash overlay in `ArrayWidget`'s value cell (`SceneRendererHost.tsx`)**

The value cell from Task 1 currently reads:

```tsx
                return (
                  <div
                    key={entry.id}
                    data-flip-id={entry.id}
                    className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}${winClass}`}
                  >
                    <span className="scene-host__array-value">{entry.value}</span>
                  </div>
                );
```

Add the flash span, keyed by `stepIndex` so it remounts (and replays its keyframe) every step it appears in:

```tsx
                return (
                  <div
                    key={entry.id}
                    data-flip-id={entry.id}
                    className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}${winClass}`}
                  >
                    <span className="scene-host__array-value">{entry.value}</span>
                    {highlight && <span key={stepIndex} className="cell-flash" />}
                  </div>
                );
```

(`highlight` is the variable already computed two lines above: `const highlight = highlights.find((h) => h.targetId === entry.id);`.)

- [ ] **Step 2: `MatrixWidget` gains `stepIndex` and a flash overlay (`SceneRendererHost.tsx`)**

`MatrixWidget`'s signature currently is:

```tsx
function MatrixWidget({
  label, rows, highlights = [], walls = null, trail = null,
}: {
  label: string;
  rows: number[][];
  highlights?: { targetId: string; kind: string }[];
  walls?: Walls | null;
  trail?: Map<string, number> | null;
}) {
```

Change to:

```tsx
function MatrixWidget({
  label, rows, highlights = [], walls = null, trail = null, stepIndex,
}: {
  label: string;
  rows: number[][];
  highlights?: { targetId: string; kind: string }[];
  walls?: Walls | null;
  trail?: Map<string, number> | null;
  stepIndex: number;
}) {
```

The cell render currently reads:

```tsx
                  return (
                    <div key={`c${c}`} className={cls.join(" ")}>
                      <span className="scene-host__array-value">{row[c] ?? ""}</span>
                      {order !== undefined && (
                        <span className="scene-host__matrix-order">{order}</span>
                      )}
                    </div>
                  );
```

Change to:

```tsx
                  return (
                    <div key={`c${c}`} className={cls.join(" ")}>
                      <span className="scene-host__array-value">{row[c] ?? ""}</span>
                      {order !== undefined && (
                        <span className="scene-host__matrix-order">{order}</span>
                      )}
                      {hl && <span key={stepIndex} className="cell-flash" />}
                    </div>
                  );
```

(`hl` is already computed a few lines above: `const hl = highlights.find((h) => h.targetId === entryId);`.)

Both places `<MatrixWidget ... />` is called (the `matrices.map` block and the `matrix2D.map` block) need `stepIndex={currentIndex}` added, e.g.:

```tsx
          return (
            <MatrixWidget
              key={name}
              label={name}
              rows={rows}
              highlights={highlights as { targetId: string; kind: string }[]}
              walls={matrixWalls}
              trail={matrixTrail}
              stepIndex={currentIndex}
            />
          );
```

(same addition in both the `matrices.map` and `matrix2D.map` blocks — they're identical `MatrixWidget` call shapes).

- [ ] **Step 3: `BoardWidget` gains `stepIndex` and a flash overlay (`VizWidgets.tsx`)**

`BoardWidget`'s signature currently is:

```tsx
export function BoardWidget({ label, rows, boxSize, highlights }: {
  label: string;
  rows: number[][];
  boxSize?: number;
  highlights: { targetId: string; kind: string }[];
}) {
```

Change to:

```tsx
export function BoardWidget({ label, rows, boxSize, highlights, stepIndex }: {
  label: string;
  rows: number[][];
  boxSize?: number;
  highlights: { targetId: string; kind: string }[];
  stepIndex: number;
}) {
```

The cell render currently reads:

```tsx
            return (
              <div key={`${r}_${c}`} className={`viz-board__cell${hl ? ` ${BOARD_HL[hl.kind] ?? ""}` : ""}${boxEdge}`}>
                {v !== 0 && <span>{v}</span>}
              </div>
            );
```

Change to:

```tsx
            return (
              <div key={`${r}_${c}`} className={`viz-board__cell${hl ? ` ${BOARD_HL[hl.kind] ?? ""}` : ""}${boxEdge}`}>
                {v !== 0 && <span>{v}</span>}
                {hl && <span key={stepIndex} className="cell-flash" />}
              </div>
            );
```

Both `<BoardWidget ... />` call sites in `SceneRendererHost.tsx` (inside `matrices.map` and `matrix2D.map`, the `hint?.kind === "board"` branches) need `stepIndex={currentIndex}` added, e.g.:

```tsx
            return (
              <BoardWidget
                key={name}
                label={name}
                rows={rows}
                boxSize={hint.boxSize}
                highlights={highlights as { targetId: string; kind: string }[]}
                stepIndex={currentIndex}
              />
            );
```

- [ ] **Step 4: CSS for `.cell-flash` (`SceneRendererHost.scss`)**

Append after the existing `.viz-board { ... }` block (end of file, before the final closing):

```scss
// ── Step-touch flash overlay (array/matrix/board cells) ──────────────────
.cell-flash {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: rgba($accent, 0.35);
  animation: cellFlash 260ms ease-out;
}

@keyframes cellFlash {
  from { opacity: 1; }
  to   { opacity: 0; }
}
```

`.scene-host__array-cell` and `.scene-host__matrix-cell` already have `position: relative;`, so the overlay anchors correctly there. `.viz-board__cell` does not — add it to the existing block:

```scss
  &__cell {
    width: 30px; height: 30px;
    position: relative;
    display: flex;
```

(only the `position: relative;` line is new; the rest of `&__cell` is unchanged.)

- [ ] **Step 5: Build**

```bash
pnpm build
```
Expected: build succeeds, no TypeScript errors.

- [ ] **Step 6: Manual verify**

```bash
pnpm dev
```
Run **Bubble Sort** and step through `Compare`/`Swap` steps — a brief amber pulse should flash over the touched array cells. For a matrix/board check, paste a small C++ snippet using a `vector<vector<int>>` (e.g. a sudoku-validity check or a simple DP grid fill) into the code editor and run it — cells the interpreter highlights each step should pulse the same way.

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/components/renderers/SceneRendererHost.tsx apps/web/src/components/renderers/VizWidgets.tsx apps/web/src/styles/SceneRendererHost.scss
git commit -m "feat(viz): flash-pulse touched array/matrix/board cells on step change"
```

---

### Task 3: CSS-only motion for remaining widgets + reduced-motion support

**Files:**
- Modify: `apps/web/src/styles/SceneRendererHost.scss` (`.viz-freq`, `.viz-set`, `.viz-deque`, `.viz-trace`, `.viz-board__cell` blocks; new `widgetEnter` keyframe; new `prefers-reduced-motion` block)

**Interfaces:**
- Consumes: existing stable React keys already in `VizWidgets.tsx` (`FreqCardsWidget` cards keyed by `key`, `SetChipsWidget` chips keyed by `key`, `DequeWidget` chips keyed by index, `TraceWidget` items keyed by index) — no JS changes needed, only CSS reacting to mount/class-toggle.
- Produces: nothing new consumed by other tasks — this is the last task.

- [ ] **Step 1: Entrance animation for freq cards, set chips, deque chips, trace items**

In `apps/web/src/styles/SceneRendererHost.scss`, the four blocks currently read (relevant lines only):

```scss
.viz-freq {
  ...
  &__card {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 40px;
    padding: 5px 8px;
    border: 1px solid $color-border;
    border-radius: $radius;
    background: $bg-1;
    font-family: $font-code;
    &--satisfied { border-color: $green; background: rgba(0, 199, 88, 0.1);
      .viz-freq__count { color: $green; } }
  }
  ...
}

.viz-set {
  &__chips { display: flex; flex-wrap: wrap; gap: 6px; }
  &__chip {
    font-family: $font-code;
    font-size: 11px;
    color: $fg;
    padding: 3px 8px;
    border: 1px solid $color-border;
    border-radius: $radius;
    background: $bg-2;
  }
  &__chip-val { color: $fg-dim; margin-left: 4px; }
}

.viz-deque {
  &__chips { display: flex; gap: 6px; }
  &__chip {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 5px 10px;
    border: 1px solid rgba(245, 166, 35, 0.5);
    border-radius: $radius;
    background: $bg-1;
    font-family: $font-code;
  }
  &__value { font-size: 13px; color: $accent; }
  &__idx { font-size: 9px; color: $fg-dim; }
}

.viz-trace {
  &__items { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-family: $font-code; }
  &__item {
    font-size: 12px;
    color: $fg;
    padding: 4px 8px;
    border: 1px solid $color-border;
    border-radius: $radius;
    background: $bg-2;
    &--emph { color: $accent; border-color: rgba(245, 166, 35, 0.4); }
  }
}
```

Add `animation: widgetEnter 200ms ease-out;` and a `transition` for the stateful color flip to each root item class:

```scss
.viz-freq {
  ...
  &__badge {
    font-family: $font-code;
    font-size: 9px;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid rgba(0, 165, 239, 0.4);
    color: #00a5ef;
    background: rgba(0, 165, 239, 0.1);
    transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
    &--done { border-color: $green; color: $green; background: rgba(0, 199, 88, 0.1); }
  }
  &__cards { display: flex; flex-wrap: wrap; gap: 6px; }
  &__card {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 40px;
    padding: 5px 8px;
    border: 1px solid $color-border;
    border-radius: $radius;
    background: $bg-1;
    font-family: $font-code;
    animation: widgetEnter 200ms ease-out;
    transition: border-color 0.15s ease, background 0.15s ease;
    &--satisfied { border-color: $green; background: rgba(0, 199, 88, 0.1);
      .viz-freq__count { color: $green; } }
  }
  ...
}

.viz-set {
  &__chips { display: flex; flex-wrap: wrap; gap: 6px; }
  &__chip {
    font-family: $font-code;
    font-size: 11px;
    color: $fg;
    padding: 3px 8px;
    border: 1px solid $color-border;
    border-radius: $radius;
    background: $bg-2;
    animation: widgetEnter 200ms ease-out;
  }
  &__chip-val { color: $fg-dim; margin-left: 4px; }
}

.viz-deque {
  &__chips { display: flex; gap: 6px; }
  &__chip {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 5px 10px;
    border: 1px solid rgba(245, 166, 35, 0.5);
    border-radius: $radius;
    background: $bg-1;
    font-family: $font-code;
    animation: widgetEnter 200ms ease-out;
  }
  &__value { font-size: 13px; color: $accent; }
  &__idx { font-size: 9px; color: $fg-dim; }
}

.viz-trace {
  &__items { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-family: $font-code; }
  &__item {
    font-size: 12px;
    color: $fg;
    padding: 4px 8px;
    border: 1px solid $color-border;
    border-radius: $radius;
    background: $bg-2;
    animation: widgetEnter 200ms ease-out;
    &--emph { color: $accent; border-color: rgba(245, 166, 35, 0.4); }
  }
}
```

- [ ] **Step 2: `widgetEnter` keyframe + board-cell color transition**

In the `.cell-flash` section added in Task 2, add the new keyframe right after `cellFlash`:

```scss
@keyframes widgetEnter {
  from { opacity: 0; transform: translateY(4px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
```

`.viz-board__cell` currently has no `transition` at all (only the `position: relative;` added in Task 2). Add one so highlight-kind changes (wash/ring/visited/error) ease instead of snapping:

```scss
  &__cell {
    width: 30px; height: 30px;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $bg-1;
    font-family: $font-code;
    font-size: 12px;
    font-weight: 700;
    color: $fg;
    transition: background 0.15s ease, box-shadow 0.15s ease, color 0.15s ease;
    &--wash { background: rgba(245, 166, 35, 0.1); color: $accent; }
    &--ring { background: rgba(245, 166, 35, 0.4); box-shadow: inset 0 0 0 2px $accent; }
    &--visited { background: rgba(226, 226, 226, 0.05); color: rgba(226, 226, 226, 0.8); }
    &--error { background: rgba(251, 44, 54, 0.15); color: $red; }
    &--box-left { border-left: 2px solid $border-strong; }
    &--box-top  { border-top: 2px solid $border-strong; }
  }
```

(only the `transition:` line is new inside `&__cell`.)

Note: `.scene-host__progress-fill` already has `transition: width 120ms linear;` (existing rule) — no change needed, just confirmed present.

- [ ] **Step 3: Reduced-motion support**

At the very end of `SceneRendererHost.scss` (after everything, including the `.cell-flash`/`widgetEnter` additions from this and the previous task):

```scss
@media (prefers-reduced-motion: reduce) {
  .scene-host, .scene-host * {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
```

This covers every animation/transition added across all three tasks (FLIP transform transitions, `cellFlash`, `widgetEnter`, and all the eased color/background transitions) in one rule, since everything renders inside `.scene-host`.

- [ ] **Step 4: Build**

```bash
pnpm build
```
Expected: build succeeds, no SCSS/TypeScript errors.

- [ ] **Step 5: Manual verify**

```bash
pnpm dev
```
Run **Two Sum** (`packages/algorithms/src/hashmap/two-sum`) or **Group Anagrams** (`packages/algorithms/src/hashmap/group-anagrams`) and step forward — new frequency cards / set chips should fade+scale in the first time their key appears, and a card flipping to "satisfied" should ease its border/background color instead of snapping. Then, in your OS accessibility settings, enable "reduce motion" (macOS: System Settings → Accessibility → Display → Reduce motion; Windows: Settings → Accessibility → Visual effects → Animation effects off; Linux/GNOME: Settings → Accessibility → Seeing → Reduce Animation), reload the app, and step through Bubble Sort again — all motion from Tasks 1–3 should collapse to effectively instant with no layout breakage.

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/styles/SceneRendererHost.scss
git commit -m "style(viz): entrance/color transitions for remaining widgets + reduced-motion support"
```

---

## Self-Review Notes

- **Spec coverage:** Array value-cell slide + pointer-chip slide (Task 1); flash-on-touch for array/matrix/board (Task 2); CSS-only enter/color transitions for freq/set/deque/trace + board-cell transition + progress-fill (confirmed pre-existing) (Task 3); reduced-motion (Task 3, Step 3). All spec sections have a task.
- **Type consistency:** `stepIndex: number` is the exact name/type used identically across `ArrayWidget` (Task 1), `MatrixWidget`, and `BoardWidget` (Task 2) — verified no naming drift (not `stepIdx`, not `index`).
- **No placeholders:** every step above shows the exact before/after code; no "similar to Task N" shorthand — matrix and board flash steps are written out in full even though they mirror the array cell pattern.
