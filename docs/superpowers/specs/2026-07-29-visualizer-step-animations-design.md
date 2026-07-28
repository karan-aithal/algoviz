# Visualizer Step Animations — codedive-style motion on step advance

**Date:** 2026-07-29
**Status:** Approved by user
**Reference:** codedive.in visual feel (bars/pointers slide, cells pulse on touch); prior
specs `2026-07-18-codedive-ui-reskin-design.md` (tokens), `2026-07-19-rich-viz-widgets-design.md`
(widget kit this feature animates).

## Goal

Every element `SceneRendererHost` renders should visibly react when the user moves to a
new step (next/prev/play/scrub), instead of jump-cutting to the new state. Scope is the
full scene host: array cells + pointer chips, matrix/board cells, freq cards, set chips,
deque chips, trace items, variable cards, recursion tree, progress strip.

Two motions matter most and get real position tracking:
- **Array value cells** slide when a `Swap` operation moves a value's identity to a new
  index (`ArrayCollection.apply` swaps by `entry.id`, so the same id — and its DOM node —
  relocates; today it just teleports).
- **Pointer chips** (`i`/`j`/`left`/`right`/...) slide from their old array cell to their
  new one, instead of disappearing and reappearing.

Everything else gets CSS-only treatment: color/border transitions on highlight-class
changes, and enter animations on genuinely new DOM nodes (already keyed by stable ids).

## Decisions (user-approved)

1. Scope: all widgets in the scene host, not just array/pointers.
2. Pointer motion: true slide (FLIP-style transform), not a fade-only cross-dissolve.
3. No new dependency. Rejected the native View Transitions API pivot (would have been
   less code) in favor of a small hand-rolled FLIP hook, per explicit user preference.
4. Everything that doesn't need position-tracking (matrix/board/freq/set/deque/trace/
   variable cards/progress bar) is CSS-only — no JS diffing of "did this value change."

## Architecture

No new dependency, no new global state. One new generic hook, one new prop threaded
through three existing widgets, and CSS additions to the single stylesheet that already
holds every scene-host widget's rules (`SceneRendererHost.scss`).

### `useFlip` hook (new — `apps/web/src/hooks/useFlip.ts`)

Generic FLIP (First-Last-Invert-Play) position-slide, reusable across any list whose
items are identified by a stable string id but may move position or remount:

```ts
export function useFlip(containerRef: React.RefObject<HTMLElement>, dep: unknown): void
```

- On every render where `dep` changes, in a `useLayoutEffect`:
  1. Query all descendants of `containerRef.current` with a `data-flip-id` attribute.
  2. For each, compare its current `getBoundingClientRect()` to the rect recorded under
     the same string id in a persistent `Map<string, DOMRect>` kept in a ref.
  3. If a prior rect exists and differs, set `transform: translate(dx, dy)` on the element
     with transitions disabled, force a reflow, then clear the transform with transitions
     enabled (`transition: transform .22s ease` from CSS) — the element animates from its
     old visual position to its new layout position.
  4. If no prior rect exists (id is new this step), leave it alone — CSS mount/enter
     styling (below) handles it.
  5. Overwrite the map with every currently-present id's fresh rect for the next run.
- Rects are keyed by **string id**, not DOM node identity — this is what makes it work
  for pointer chips, which physically remount into a different parent slot each time they
  move (chip DOM nodes live nested under the array cell they currently point at). FLIP by
  definition compares "before" and "after" rects; it doesn't require the same node.
- No animation plays if `dep` is unchanged (component re-renders for unrelated reasons
  don't retrigger motion).

### `ArrayWidget` changes (`SceneRendererHost.tsx`)

- Pointer-chip row (`scene-host__array-chips`): add a ref, call
  `useFlip(chipsRowRef, stepIndex)`, tag each chip span with
  `data-flip-id={ptr.label}`.
- Value-cell row (`scene-host__array-values`): add a ref, call
  `useFlip(valuesRowRef, stepIndex)`, tag each cell with `data-flip-id={entry.id}`.
- These are the two rows where content can reposition (swap, pointer move); the index row
  never reorders and needs nothing.

### Flash-on-touch overlay (`ArrayWidget`, `MatrixWidget`, `BoardWidget`)

Instead of diffing "did this cell's value or highlight change since last step" across
five different data shapes (array entries, matrix cells, hashmap pairs, freq counts,
scalars), reuse the highlight data the model already computes per step: whenever a cell
has a `highlight` entry this step, render a small absolutely-positioned decorative overlay
keyed by the step index:

```tsx
{highlight && <span key={stepIndex} className="cell-flash" />}
```

A new `key` every step forces React to mount a fresh DOM node, so the CSS `@keyframes`
enter-pulse on `.cell-flash` always replays — no manual class-toggle timing, no stored
"previous value" anywhere. `stepIndex` (`= currentIndex`) is threaded down as a new prop
from `SceneRendererHost`'s three call sites for these widgets.

### Everything else — CSS only, no JS changes

`FreqCardsWidget`, `SetChipsWidget`, `DequeWidget`, `TraceWidget`, variable cards, the
recursion tree, and the progress strip need no code changes:

- Their list items are already keyed by a stable id (map key, set value, deque index).
  When a genuinely new key appears, React mounts a real new DOM node — an `@keyframes`
  "enter" animation on that element's class plays automatically the first time, for free.
- Boolean state flips that already exist (`viz-freq__card--satisfied`,
  `viz-freq__badge--done`) get an eased CSS `transition` on background/border/color so the
  flip reads as a change instead of a snap.
- The progress-fill bar already re-renders with a new `width` every step; it just needs
  `transition: width` added (currently `width 120ms linear` per existing CSS — verify/tune
  during implementation, don't duplicate the rule).

### CSS additions (`SceneRendererHost.scss` only — no new file)

- Reuse the existing `$transition` variable (`variables.scss`) for background-color /
  border-color / color transitions on all highlight-modifier classes
  (`scene-host__bar--*`, `viz-board__cell--*`, freq/set satisfied states).
- Two new `@keyframes`: a quick pulse (`cellFlash`, ~250ms) for `.cell-flash`, and a quick
  fade+slight-scale-in (`widgetEnter`, ~200ms) applied to the root class of freq cards,
  set chips, deque chips, and trace items (mount-triggered only, matches existing
  `pulse-placeholder` precedent in `topbar_actions.scss`).
- `transform: translate(...)` transitions used by `useFlip` are plain CSS
  (`transition: transform .22s ease`) on the flipped elements — no keyframes needed there,
  the hook drives the `style.transform` value directly.
- One `@media (prefers-reduced-motion: reduce)` block scoped to `.scene-host` that
  collapses all animation/transition durations to near-zero.

## Data flow summary

1. User advances a step (next/prev/play-tick/scrub) → `usePlaybackStore.currentIndex`
   changes (existing mechanism, untouched).
2. `SceneRendererHost` re-renders with the new `step`; passes `stepIndex={currentIndex}`
   into `ArrayWidget`/`MatrixWidget`/`BoardWidget`.
3. `ArrayWidget`'s two `useFlip` calls fire their `useLayoutEffect` (dep = `stepIndex`
   changed), measuring pre/post rects for chips and value cells and animating any that
   moved.
4. Any cell carrying a `highlight` this step remounts its `.cell-flash` overlay (new key),
   replaying the pulse keyframe.
5. Any widget elsewhere in the tree with a brand-new stable key mounts fresh and plays its
   `widgetEnter` keyframe; boolean class flips (satisfied/done) ease via `$transition`.

## Constraints

- No new npm dependency.
- No changes to `packages/core` or `packages/parser` — this is purely an
  `apps/web` rendering concern; `Step`/`VizHints` data model is untouched.
- Renderer stays algorithm-ignorant — motion is derived from existing generic fields
  (`highlight`, stable ids), never from algorithm-specific knowledge.
- Large grids (matrix/board can reach ~1600 cells) get no per-cell FLIP tracking (they
  never reposition, so none is needed) and the flash overlay is one cheap `<span>` per
  highlighted cell only (not per cell), so no per-render cost scales with grid size beyond
  what already renders today.

## Error handling / edge cases

- `useFlip` no-ops safely if `containerRef.current` is null (panel not mounted / no
  entries) or if a queried element has zero size (nothing to animate).
- A pointer or array entry that disappears between steps is simply not flipped (no exit
  animation) — acceptable, matches "no new dependency" constraint; noted as the one
  deliberate corner cut.
- `prefers-reduced-motion: reduce` fully disables all motion added by this feature.

## Testing

No test framework for this project constraint (visual-only feature, matches the
`2026-07-19` spec's precedent). Verification is manual via `pnpm dev`:

- Run a swap-based sort (e.g. bubble sort) → array bars visibly slide to their new index
  on `Swap` steps, not teleport.
- Run a two-pointer / sliding-window algorithm → `left`/`right` (or `i`/`j`) pointer chips
  slide across cells as they move.
- Run a board/matrix algorithm (e.g. sudoku validity, DP grid) → touched cells pulse.
- Run a frequency-map algorithm (e.g. anagram grouping) → new freq cards/set chips fade in
  the first time their key appears.
- Toggle OS-level "reduce motion" → all of the above collapses to instant, no layout
  breakage.

## Out of scope

- Exit/removal animations for pointers or array entries that disappear.
- Position-tracking (FLIP) for matrix/board/freq/set/deque items — none of them reorder
  in place today, so plain CSS transitions cover them.
- Native View Transitions API (considered, rejected by user in favor of hand-rolled FLIP).
- Any change to the underlying `Step`/`VizHints` data model.
