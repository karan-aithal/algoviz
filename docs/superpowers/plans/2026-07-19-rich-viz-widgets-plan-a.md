# Rich Viz Widgets — Plan A (model + renderer + built-ins + shortcuts)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the `Step.viz` hint model, the renderer widget kit (caption, progress, aggregates, pointer chips, window regions, freq cards, set chips, deque, trace, chart, board), keyboard shortcuts, and hint emission from existing built-in algorithms.

**Architecture:** One new optional `viz?: VizHints` field on `Step` carries semantics; raw data keeps its existing channels (`dsSnapshot`, `variables.__hashmaps__`, `__namedArrays__`, `__matrix2D__`, `__matrixParams__`). `SceneRendererHost` resolves `WidgetHint`s: a claimed data entry renders via its rich widget instead of the default; everything else renders as today. Spec: `docs/superpowers/specs/2026-07-19-rich-viz-widgets-design.md`.

**Tech Stack:** React 19 + Vite + SCSS (codedive tokens from `variables.scss`), TypeScript strict, Zustand playback store. No new dependencies.

## Global Constraints

- No Tailwind, no new runtime dependencies, offline capable.
- Renderer/React never import algorithm/parser internals — `viz` is plain data on `Step`.
- All model additions optional; steps without `viz` must render exactly as before.
- Palette tokens (exact): accent `#f5a623`, blue `#3080ff`, sky `#00a5ef`, green `#00c758`, yellow `#fac800`, red `#fb2c36`; SCSS vars `$bg $bg-1 $bg-2 $fg $fg-dim $accent $green $yellow $red $blue $color-border $radius $transition` + mixin `mono-label` exist in `apps/web/src/styles/variables.scss`.
- Role→color: left/slow=blue, right/fast=sky `#00a5ef`, i/j/k/mid=accent.
- Caption colors by kind: info=`$color-border`, expand=sky, shrink=`$yellow`, hit=`$green`, miss/error=`$red` (left border + tinted text).
- No test framework. Every task: `pnpm build` green + named manual check + commit.
- Branch: continue on `ui/codedive-reskin`.

---

### Task A1: VizHints model

**Files:**
- Create: `packages/core/src/models/VizHints.ts`
- Modify: `packages/core/src/models/Step.ts` (add one field)
- Modify: `packages/core/src/models/index.ts` (export)

**Interfaces:**
- Produces: types `VizHints`, `WidgetHint`, `WindowRegion`, `PointerRole`, `CaptionKind` exported from `@algoviz/core/models/VizHints`; `Step.viz?: VizHints`.

- [ ] **Step 1: Create `packages/core/src/models/VizHints.ts`** — copy the full `VizHints` type block verbatim from the spec's "Data model" section (`PointerRole`, `CaptionKind`, `WindowRegion`, `WidgetHint`, `VizHints`).

- [ ] **Step 2: Add to `Step.ts`** — inside `interface Step`, after `variables`:

```ts
  readonly viz?: import("./VizHints").VizHints;
```

(or a top import `import type { VizHints } from "./VizHints";` + `readonly viz?: VizHints;` — match file's existing import style, which uses top imports.)

- [ ] **Step 3: Export from `packages/core/src/models/index.ts`**: `export * from "./VizHints";`

- [ ] **Step 4: Build + commit**

```bash
pnpm build
git add packages/core/src/models
git commit -m "feat(core): VizHints model on Step (regions, widgets, roles, aggregates)"
```

---

### Task A2: Frame widgets — caption box, progress strip, aggregates footer, kbd hints

**Files:**
- Modify: `apps/web/src/components/renderers/ScenePanel.tsx`
- Modify: `apps/web/src/components/renderers/SceneRendererHost.tsx`
- Modify: `apps/web/src/styles/ScenePanel.scss`
- Modify: `apps/web/src/styles/SceneRendererHost.scss`

**Interfaces:**
- Consumes: `usePlaybackStore` (`steps`, `currentIndex`), `Step.message`, `Step.viz?.captionKind`, `Step.viz?.aggregates`.
- Produces: ScenePanel header shows kbd hint; caption/progress/footer render inside SceneRendererHost above/below the canvas (NOT inside the pan/zoom transform).

- [ ] **Step 1: Progress strip + caption in `SceneRendererHost.tsx`** — after the toolbar div, before the canvas div, insert (uses existing `steps`, `currentIndex`, `step` vars):

```tsx
      {/* Step progress strip */}
      {steps.length > 1 && (
        <div className="scene-host__progress">
          <div
            className="scene-host__progress-fill"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>
      )}

      {/* Operation caption */}
      {step?.message && (
        <div className={`scene-host__caption scene-host__caption--${step.viz?.captionKind ?? "info"}`}>
          {step.message}
        </div>
      )}
```

- [ ] **Step 2: Aggregates footer** — before the closing tag of `.scene-host` (next to the output panel block):

```tsx
      {step?.viz?.aggregates && Object.keys(step.viz.aggregates).length > 0 && (
        <div className="scene-host__aggregates">
          {Object.entries(step.viz.aggregates).map(([k, v]) => (
            <span key={k} className="scene-host__aggregate">
              <span className="scene-host__aggregate-label">{k}</span>
              <span className="scene-host__aggregate-value">{String(v)}</span>
            </span>
          ))}
        </div>
      )}
```

- [ ] **Step 3: Styles in `SceneRendererHost.scss`** (append):

```scss
.scene-host__progress {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: rgba(245, 166, 35, 0.12);
  z-index: 6;
  .scene-host__progress-fill {
    height: 100%;
    background: $accent;
    transition: width 120ms linear;
  }
}

.scene-host__caption {
  position: absolute;
  top: 10px; left: 50%;
  transform: translateX(-50%);
  max-width: min(92%, 640px);
  padding: 6px 12px;
  background: $bg-1;
  border: 1px solid $color-border;
  border-left-width: 3px;
  border-radius: $radius;
  font-family: $font-code;
  font-size: 11px;
  color: $fg;
  z-index: 6;
  pointer-events: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &--expand { border-left-color: #00a5ef; }
  &--shrink { border-left-color: $yellow; }
  &--hit    { border-left-color: $green; }
  &--miss, &--error { border-left-color: $red; }
  &--info   { border-left-color: $border-strong; }
}

.scene-host__aggregates {
  position: absolute;
  bottom: 10px; left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 16px;
  z-index: 6;
  pointer-events: none;
  .scene-host__aggregate {
    display: flex;
    align-items: baseline;
    gap: 6px;
    font-family: $font-code;
  }
  .scene-host__aggregate-label { font-size: 10px; color: $fg-dim; }
  .scene-host__aggregate-value { font-size: 13px; color: $fg; font-variant-numeric: tabular-nums; }
}
```

(Confirm file has `@use "./variables" as *;` at top — add if missing.)

- [ ] **Step 4: Kbd hint in ScenePanel header** — in `ScenePanel.tsx` header div, after the title span:

```tsx
        <span className="scene-panel__kbd">← → space r</span>
```

`ScenePanel.scss`:

```scss
  &__kbd {
    margin-left: auto;
    font-family: $font-code;
    font-size: 10px;
    color: $fg-dim;
    letter-spacing: 0.08em;
  }
```

- [ ] **Step 5: Build + manual check** — `pnpm build && pnpm dev`: run any algorithm; amber progress strip advances, caption shows step message top-center, kbd hint in panel header. Caption must not pan/zoom with canvas.

- [ ] **Step 6: Commit**

```bash
git add apps/web/src
git commit -m "feat(viz): caption box, progress strip, aggregates footer, kbd hints"
```

---

### Task A3: Keyboard shortcuts

**Files:**
- Modify: `apps/web/src/App.tsx`

**Interfaces:**
- Consumes: `engineRef` from `useEngineBridge` (has `play, pause, next, prev, restart, isPlaying`), `steps` from playback store — all already in `App()` scope.

- [ ] **Step 1: Add effect in `App.tsx`** (top-level of `App()`, after `engineRef` is available; add `useEffect` to the existing react import):

```tsx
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
```

(If `engineRef` identity is unstable and retriggers the effect harmlessly, that's fine; if tsc complains about deps, include exactly what it asks.)

- [ ] **Step 2: Build + manual check** — arrows step, space toggles, r restarts; typing in Monaco/inputs unaffected.

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/App.tsx
git commit -m "feat(ui): keyboard playback shortcuts (arrows, space, r)"
```

---

### Task A4: ArrayWidget v2 — pointer chips, window region, header line

**Files:**
- Modify: `apps/web/src/components/renderers/SceneRendererHost.tsx` (ArrayWidget + call sites)
- Modify: `apps/web/src/styles/SceneRendererHost.scss`

**Interfaces:**
- Consumes: `Step.viz?.regions`, `Step.viz?.pointerRoles`, `Step.viz?.headerText`, existing `pointers`/`highlights`/`entries`.
- Produces: `ArrayWidget` new optional props: `headerText?: string; region?: { fromIndex: number; toIndex: number; dimOutside: boolean }; pointerRoles?: Record<string, string>`. Existing callers without new props render unchanged.

- [ ] **Step 1: Add role color constant** near `HIGHLIGHT_CLASS`:

```tsx
const ROLE_CLASS: Record<string, string> = {
  left: "scene-host__ptr-chip--blue",
  slow: "scene-host__ptr-chip--blue",
  right: "scene-host__ptr-chip--sky",
  fast: "scene-host__ptr-chip--sky",
  i: "scene-host__ptr-chip--accent",
  j: "scene-host__ptr-chip--accent",
  k: "scene-host__ptr-chip--accent",
  mid: "scene-host__ptr-chip--accent",
};
```

- [ ] **Step 2: Rework `ArrayWidget`**

```tsx
function ArrayWidget({
  label, entries, highlights, pointers = [], headerText, region, pointerRoles = {},
}: {
  label: string;
  entries: ArrayEntry[];
  highlights: { targetId: string; kind: string }[];
  pointers?: { label: string; targetId: string }[];
  headerText?: string;
  region?: { fromIndex: number; toIndex: number; dimOutside: boolean };
  pointerRoles?: Record<string, string>;
}) {
  const from = region ? Math.max(0, Math.min(region.fromIndex, entries.length - 1)) : -1;
  const to   = region ? Math.max(0, Math.min(region.toIndex,   entries.length - 1)) : -1;
  const hasPointers = pointers.length > 0;
  return (
    <div className="scene-host__array-widget">
      <div className="scene-host__array-label">
        {headerText ?? label.toUpperCase()}
      </div>
      <div className="scene-host__array-grid">
        {entries.length === 0 ? (
          <div className="scene-host__array-empty">empty</div>
        ) : (
          <>
            {/* Pointer chips row — stable slot above values */}
            {hasPointers && (
              <div className="scene-host__array-chips">
                {entries.map((entry) => {
                  const ptrs = pointers.filter((p) => p.targetId === entry.id);
                  return (
                    <div key={`${entry.id}-chip`} className="scene-host__array-chip-slot">
                      {ptrs.map((ptr) => (
                        <span
                          key={ptr.label}
                          className={`scene-host__ptr-chip ${ROLE_CLASS[pointerRoles[ptr.label] ?? ""] ?? "scene-host__ptr-chip--accent"}`}
                        >
                          {ptr.label}
                        </span>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
            {/* Values row */}
            <div className={`scene-host__array-values${region ? " scene-host__array-values--windowed" : ""}`}>
              {entries.map((entry, idx) => {
                const highlight = highlights.find((h) => h.targetId === entry.id);
                const hClass = highlight ? (HIGHLIGHT_CLASS[highlight.kind] ?? "") : "";
                const inWindow = region ? idx >= from && idx <= to : true;
                const winClass = region
                  ? inWindow
                    ? " scene-host__array-cell--in-window"
                    : region.dimOutside ? " scene-host__array-cell--dimmed" : ""
                  : "";
                return (
                  <div key={entry.id} className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}${winClass}`}>
                    <span className="scene-host__array-value">{entry.value}</span>
                  </div>
                );
              })}
            </div>
            {/* Indices row */}
            <div className="scene-host__array-indices">
              {entries.map((_, idx) => (
                <div key={idx} className="scene-host__array-index"><span>{idx}</span></div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
```

(The old bottom pointers row is replaced by the chip row above values — codedive pattern.)

- [ ] **Step 3: Wire at primary call site** — in the main render, primary ArrayWidget call gains:

```tsx
                headerText={step?.viz?.headerText}
                region={step?.viz?.regions?.find(
                  (r) => r.kind === "window" &&
                    (r.target === ((step as any)?.arrayName ?? "array") || r.target === "array")
                )}
                pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
```

Secondary array call sites (`allArrays`, `namedArrays`): add `region={step?.viz?.regions?.find(r => r.kind === "window" && r.target === name)}` and same `pointerRoles`.

- [ ] **Step 4: Styles** (append to `SceneRendererHost.scss`):

```scss
.scene-host__array-chips {
  display: flex;
  gap: 4px;
  min-height: 18px;
  margin-bottom: 2px;
}
.scene-host__array-chip-slot {
  flex: 1;
  display: flex;
  justify-content: center;
  gap: 2px;
}
.scene-host__ptr-chip {
  font-family: $font-code;
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 1px 5px;
  border-radius: $radius;
  border: 1px solid;
  line-height: 1.4;

  &--accent { color: $accent; border-color: rgba(245, 166, 35, 0.3); background: rgba(245, 166, 35, 0.15); }
  &--blue   { color: $blue;   border-color: rgba(48, 128, 255, 0.3); background: rgba(48, 128, 255, 0.15); }
  &--sky    { color: #00a5ef; border-color: rgba(0, 165, 239, 0.3);  background: rgba(0, 165, 239, 0.15); }
}
.scene-host__array-cell--in-window { border-color: rgba(245, 166, 35, 0.5); }
.scene-host__array-cell--dimmed {
  opacity: 0.35;
  .scene-host__array-value { color: $fg-dim; }
}
```

NOTE: `.scene-host__array-chip-slot` uses `flex: 1` so chip slots align with equal-width cells; if existing `.scene-host__array-cell` has fixed width (check the SCSS), give `.scene-host__array-chip-slot` the same fixed width instead of flex.

- [ ] **Step 5: Build + manual check** — run sliding-window built-in (hints arrive in A6; for now verify unchanged rendering with no `viz`, chips row shows for existing pointers with accent style, no layout jump between steps with/without pointers on same array).

- [ ] **Step 6: Commit**

```bash
git add apps/web/src
git commit -m "feat(viz): array pointer chips, window region dimming, header line"
```

---

### Task A5: Hashing + structure widgets — FreqCards, SetChips, Deque, Trace, Chart, Board

**Files:**
- Create: `apps/web/src/components/renderers/VizWidgets.tsx` (all six widgets, one file — they share chip/card vocabulary)
- Modify: `apps/web/src/components/renderers/SceneRendererHost.tsx` (hint resolution + render)
- Modify: `apps/web/src/styles/SceneRendererHost.scss`

**Interfaces:**
- Consumes: `WidgetHint` from `@algoviz/core/models/VizHints`; data channels already extracted in SceneRendererHost (`hashmapData`, `namedArrays`, `matrix2D`, `matrixParams`, `pointers`).
- Produces (from `VizWidgets.tsx`):
  - `FreqCardsWidget({ label, counts, need }: { label: string; counts: { key: string; value: number }[]; need?: Record<string, number> })`
  - `SetChipsWidget({ label, items }: { label: string; items: { key: string; value?: number }[] })`
  - `DequeWidget({ label, items }: { label: string; items: { value: number; index?: number }[] })`
  - `TraceWidget({ label, items }: { label: string; items: { text: string; emphasis?: boolean }[] })`
  - `ChartWidget({ label, values, pointers, pointerRoles, overlays }: { label: string; values: number[]; pointers: { label: string; index: number }[]; pointerRoles: Record<string, string>; overlays?: { kind: "area" | "level"; fromIndex: number; toIndex: number; value: number }[] })`
  - `BoardWidget({ label, rows, boxSize, highlights }: { label: string; rows: number[][]; boxSize?: number; highlights: { targetId: string; kind: string }[] })`

- [ ] **Step 1: Create `VizWidgets.tsx`**

```tsx
// Rich viz widgets — data in, DOM out. No algorithm knowledge.
const SKY = "#00a5ef";
const ROLE_COLOR: Record<string, string> = {
  left: "#3080ff", slow: "#3080ff",
  right: SKY, fast: SKY,
};
const ACCENT = "#f5a623";

export function FreqCardsWidget({ label, counts, need }: {
  label: string;
  counts: { key: string; value: number }[];
  need?: Record<string, number>;
}) {
  const have = need
    ? Object.keys(need).filter((k) => (counts.find((c) => c.key === k)?.value ?? 0) >= need[k]).length
    : 0;
  const keys = need
    ? Object.keys(need).map((k) => ({ key: k, value: counts.find((c) => c.key === k)?.value ?? 0 }))
    : counts;
  return (
    <div className="viz-freq">
      <div className="viz-widget-header">
        <span className="viz-widget-label">{label}</span>
        {need && (
          <span className={`viz-freq__badge${have >= Object.keys(need).length ? " viz-freq__badge--done" : ""}`}>
            HAVE: {have} / NEED: {Object.keys(need).length}
          </span>
        )}
      </div>
      <div className="viz-freq__cards">
        {keys.length === 0 && <span className="viz-empty">{"{}"}</span>}
        {keys.map(({ key, value }) => {
          const target = need?.[key];
          const satisfied = target !== undefined && value >= target;
          return (
            <div key={key} className={`viz-freq__card${satisfied ? " viz-freq__card--satisfied" : ""}`}>
              <span className="viz-freq__key">{key}</span>
              <span className="viz-freq__count">
                {value}
                {target !== undefined && <span className="viz-freq__need">/{target}</span>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SetChipsWidget({ label, items }: {
  label: string;
  items: { key: string; value?: number }[];
}) {
  return (
    <div className="viz-set">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <div className="viz-set__chips">
        {items.length === 0 && <span className="viz-empty">{"{}"}</span>}
        {items.map(({ key, value }) => (
          <span key={key} className="viz-set__chip">
            {key}
            {value !== undefined && <span className="viz-set__chip-val">→ {value}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DequeWidget({ label, items }: {
  label: string;
  items: { value: number; index?: number }[];
}) {
  return (
    <div className="viz-deque">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <div className="viz-deque__chips">
        {items.length === 0 && <span className="viz-empty">empty</span>}
        {items.map((it, i) => (
          <div key={i} className="viz-deque__chip">
            <span className="viz-deque__value">{it.value}</span>
            {it.index !== undefined && <span className="viz-deque__idx">idx {it.index}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TraceWidget({ label, items }: {
  label: string;
  items: { text: string; emphasis?: boolean }[];
}) {
  return (
    <div className="viz-trace">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <div className="viz-trace__items">
        {items.map((it, i) => (
          <span key={i} className={`viz-trace__item${it.emphasis ? " viz-trace__item--emph" : ""}`}>
            {it.text}
          </span>
        ))}
      </div>
    </div>
  );
}

const CHART_W = 400, CHART_H = 200, CHART_PAD = 14, AXIS_Y = CHART_H - 30;

export function ChartWidget({ label, values, pointers, pointerRoles, overlays = [] }: {
  label: string;
  values: number[];
  pointers: { label: string; index: number }[];
  pointerRoles: Record<string, string>;
  overlays?: { kind: "area" | "level"; fromIndex: number; toIndex: number; value: number }[];
}) {
  if (values.length === 0) return null;
  const max = Math.max(...values, 1);
  const bw = (CHART_W - CHART_PAD * 2) / values.length;
  const x = (i: number) => CHART_PAD + i * bw;
  const h = (v: number) => (v / max) * (AXIS_Y - 16);
  const active = new Set(pointers.map((p) => p.index));
  return (
    <div className="viz-chart">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} width="100%" className="viz-chart__svg">
        <line x1={CHART_PAD - 2} y1={AXIS_Y} x2={CHART_W - CHART_PAD + 2} y2={AXIS_Y} stroke="#333" strokeWidth="1" />
        {values.map((v, i) => (
          <rect
            key={i}
            x={x(i) + 1} y={AXIS_Y - h(v)} width={bw - 2} height={h(v)} rx="2"
            fill={active.has(i) ? ACCENT : "#1b1b1b"}
            stroke={active.has(i) ? ACCENT : "#262626"}
            strokeWidth="1"
          />
        ))}
        {overlays.map((o, i) =>
          o.kind === "area" ? (
            <rect
              key={`ov-${i}`}
              x={x(o.fromIndex)} y={AXIS_Y - h(o.value)}
              width={x(o.toIndex) + bw - x(o.fromIndex)} height={h(o.value)}
              fill="rgba(48,128,255,0.16)" stroke="rgba(48,128,255,0.3)" strokeWidth="1" rx="2"
            />
          ) : (
            <line
              key={`ov-${i}`}
              x1={CHART_PAD} y1={AXIS_Y - h(o.value)} x2={CHART_W - CHART_PAD} y2={AXIS_Y - h(o.value)}
              stroke="rgba(48,128,255,0.5)" strokeWidth="1" strokeDasharray="4 3"
            />
          )
        )}
        {pointers.map((p) => {
          const cx = x(p.index) + bw / 2;
          const color = ROLE_COLOR[pointerRoles[p.label] ?? ""] ?? ACCENT;
          return (
            <g key={p.label}>
              <line x1={cx} y1={AXIS_Y + 2} x2={cx} y2={AXIS_Y + 8} stroke={color} strokeWidth="1.5" />
              <text x={cx} y={AXIS_Y + 20} textAnchor="middle" fontSize="11" fontFamily="monospace" fill={color}>
                {p.label}
              </text>
              <text x={cx} y={AXIS_Y - h(values[p.index] ?? 0) - 5} textAnchor="middle" fontSize="9" fontFamily="monospace" fill={color}>
                {values[p.index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const BOARD_HL: Record<string, string> = {
  active: "viz-board__cell--ring",
  compare: "viz-board__cell--wash",
  visited: "viz-board__cell--visited",
  sorted: "viz-board__cell--visited",
  swap: "viz-board__cell--error",
  error: "viz-board__cell--error",
};

export function BoardWidget({ label, rows, boxSize, highlights }: {
  label: string;
  rows: number[][];
  boxSize?: number;
  highlights: { targetId: string; kind: string }[];
}) {
  if (rows.length === 0) return null;
  const cols = rows[0]?.length ?? 0;
  return (
    <div className="viz-board">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <div className="viz-board__grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {rows.map((row, r) =>
          row.map((v, c) => {
            const hl = highlights.find((h) => h.targetId === `${label}_${r}_${c}`);
            const boxEdge =
              boxSize && boxSize > 0
                ? `${c % boxSize === 0 && c !== 0 ? " viz-board__cell--box-left" : ""}${r % boxSize === 0 && r !== 0 ? " viz-board__cell--box-top" : ""}`
                : "";
            return (
              <div key={`${r}_${c}`} className={`viz-board__cell${hl ? ` ${BOARD_HL[hl.kind] ?? ""}` : ""}${boxEdge}`}>
                {v !== 0 && <span>{v}</span>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Hint resolution in `SceneRendererHost.tsx`** — after data-channel extraction:

```tsx
  import types + widgets at top:
  import type { WidgetHint } from "@algoviz/core/models/VizHints";
  import { FreqCardsWidget, SetChipsWidget, DequeWidget, TraceWidget, ChartWidget, BoardWidget } from "./VizWidgets";
```

```tsx
  const hints = (step?.viz?.widgets ?? []) as WidgetHint[];
  const hintFor = (name: string) => hints.find((h) => h.target === name);
  const claimed = new Set(hints.map((h) => h.target));
  const pointerRoles = (step?.viz?.pointerRoles ?? {}) as Record<string, string>;
```

Then adjust existing render paths:
- Hashmaps: `Object.entries(hashmapData)` — if `hintFor(name)?.kind === "freqmap"`: render `FreqCardsWidget` with `counts={pairs.map(p => ({ key: String(p.key), value: p.value }))}` and `need` built from `hashmapData[hint.needTarget]` (map pairs to `Record<string, number>`; `needTarget` map itself is NOT rendered separately — add its name to `claimed`). If kind `"set"`: `SetChipsWidget` with `items={pairs.map(p => ({ key: String(p.key), value: p.value }))}`. Else default `HashMapWidget`. Skip any map whose name is in `claimed` as a needTarget.
- Named arrays: if `hintFor(name)?.kind === "chart"`: `ChartWidget` with `values`, chart pointers derived from step pointers whose targetId matches `${name}_${i}` pattern (`const m = /_(\d+)$/.exec(p.targetId)` → index), `pointerRoles`, `overlays={hint.overlays}`. If kind `"deque"`: `DequeWidget` (`items = values.map(v => ({ value: v }))`). Else default `ArrayWidget`.
- Matrices (`matrix2D` + `matrixParams`): if `hintFor(name)?.kind === "board"`: `BoardWidget` with `boxSize={hint.boxSize}` and step highlights; else default `MatrixWidget`.
- Trace: hints of kind `"trace"` render `TraceWidget label={hint.target} items={hint.items ?? []}` regardless of data channels (data is inline).

- [ ] **Step 3: Styles** (append to `SceneRendererHost.scss`):

```scss
// ── Rich viz widgets ───────────────────────────────────────────────────
.viz-widget-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.viz-widget-label {
  @include mono-label(10px);
  color: $fg-dim;
}
.viz-empty {
  font-family: $font-code;
  font-size: 12px;
  font-style: italic;
  color: $fg-dim;
}

.viz-freq {
  &__badge {
    font-family: $font-code;
    font-size: 9px;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid rgba(0, 165, 239, 0.4);
    color: #00a5ef;
    background: rgba(0, 165, 239, 0.1);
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
    &--satisfied { border-color: $green; background: rgba(0, 199, 88, 0.1);
      .viz-freq__count { color: $green; } }
  }
  &__key { font-size: 12px; font-weight: 700; color: $fg; }
  &__count { font-size: 10px; color: $fg-dim; font-variant-numeric: tabular-nums; }
  &__need { opacity: 0.5; }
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

.viz-chart { width: min(440px, 90%); }

.viz-board {
  &__grid {
    display: grid;
    gap: 1px;
    background: $color-border;
    border: 1px solid $color-border;
    border-radius: $radius;
    overflow: hidden;
    width: fit-content;
  }
  &__cell {
    width: 30px; height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $bg-1;
    font-family: $font-code;
    font-size: 12px;
    font-weight: 700;
    color: $fg;
    &--wash { background: rgba(245, 166, 35, 0.1); color: $accent; }
    &--ring { background: rgba(245, 166, 35, 0.4); box-shadow: inset 0 0 0 2px $accent; }
    &--visited { background: rgba(226, 226, 226, 0.05); color: rgba(226, 226, 226, 0.8); }
    &--error { background: rgba(251, 44, 54, 0.15); color: $red; }
    &--box-left { border-left: 2px solid $border-strong; }
    &--box-top  { border-top: 2px solid $border-strong; }
  }
}
```

- [ ] **Step 4: Build + manual check** — `pnpm build` green; `pnpm dev` with no hints = rendering unchanged (widgets dormant).

- [ ] **Step 5: Commit**

```bash
git add apps/web/src
git commit -m "feat(viz): freq cards, set chips, deque, trace, chart, board widgets"
```

---

### Task A6: Built-in algorithms emit viz hints

**Files:**
- Modify: `apps/web/src/services/CppCompilerService.ts` ONLY IF built-in steps flow through it — first inspect `packages/algorithms/src/runner/AlgorithmRunner.ts` and the built-in algorithm files listed below; hints must be attached where each algorithm's steps are built (likely per-algorithm via the runner's step-build call or a post-pass).
- Modify (per algorithm; adjust to real file names found):
  - `packages/algorithms/src/hashmap/two-sum/…`
  - `packages/algorithms/src/array/sliding-window/…`
  - `packages/algorithms/src/array/binary-search/…`
  - `packages/algorithms/src/array/kadane/…`
  - `packages/algorithms/src/hashmap/top-k-frequent/…`, `group-anagrams/…`
  - `packages/algorithms/src/hashset/longest-consecutive/…`, `dedup/…`, `intersection/…`

**Interfaces:**
- Consumes: `VizHints` types from Task A1; each algorithm's existing step-emission API (`IAlgorithm`, `AlgorithmRunner`).
- Produces: steps carrying `viz` per the mapping below. Mechanism: if the runner builds Steps, add an optional `viz` passthrough (e.g., algorithms call an existing `setVar`-like context method or return per-op metadata — follow whatever the runner's op→step mapping supports with the smallest addition; do NOT invent a parallel step channel).

**Hint mapping (requirements):**

| Algorithm | viz |
|---|---|
| two-sum | `headerText: "nums · target = N"`, set hint on its seen-map, `captionKind: "hit"` on match step |
| sliding-window | window region on primary array (left..right, dimOutside), pointerRoles `{left: "left", right: "right"}` (match actual pointer labels), aggregates `{ "max": … }` from its tracked best value |
| binary-search | pointerRoles `{left: "left", right: "right", mid: "mid"}`, window region left..right (dimOutside true), captionKind `"shrink"` on bound-move steps, `"hit"` on found |
| kadane | aggregates `{ "max sum": best }`, window region for current subarray |
| top-k-frequent, group-anagrams | freqmap hint on count map (no needTarget) |
| longest-consecutive, dedup, intersection | set hint on the hashset |

- [ ] **Step 1: Read `AlgorithmRunner.ts` + the two-sum implementation; decide the smallest viz-attachment point; note it in the report.**
- [ ] **Step 2: Implement passthrough + two-sum hints; `pnpm build`; manual check two-sum in dev (set chips render, hit caption green).**
- [ ] **Step 3: Implement remaining algorithms' hints per mapping.**
- [ ] **Step 4: Manual check each in dev picker: sliding-window (window dims outside, blue/sky chips, max footer), binary-search (shrink captions), kadane, top-k, longest-consecutive.**
- [ ] **Step 5: Commit**

```bash
git add packages/algorithms apps/web/src
git commit -m "feat(algorithms): built-ins emit viz hints (windows, sets, freq, aggregates)"
```

---

### Task A7: Verification pass

**Files:** none.

- [ ] **Step 1:** `pnpm build` green.
- [ ] **Step 2:** Manual matrix in `pnpm dev`: every built-in algorithm renders; algorithms WITHOUT hints unchanged; C++ upload path (paste `maxSubArray.cpp`) still renders as before (no hints yet — Plan B); keyboard shortcuts work; caption/progress/aggregates behave during scrubbing (TimelinePanel) and jumping.
- [ ] **Step 3:** Check zoom/pan: caption, progress, aggregates, output stay fixed; widgets pan.
- [ ] **Step 4:** Report findings; fixes go to the task they belong to.
