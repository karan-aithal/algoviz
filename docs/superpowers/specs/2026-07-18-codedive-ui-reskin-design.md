# AlgoViz UI/UX Reskin — codedive Style

**Date:** 2026-07-18
**Status:** Approved by user
**Reference:** `codediveUI/` (static export of codedive.in — `index.html` + per-problem pages)

## Goal

Restyle the AlgoViz web app (`apps/web` + `packages/renderer` theme) to match the codedive.in
design language. **Zero functional changes** — all stores, hooks, engine, parser, compiler
service, and algorithm code stay untouched. Component props/APIs stay stable except where a
component is retired (FloatingSceneWindow).

## Decisions (user-approved)

1. **Scope:** Reskin the existing IDE layout (ActivityBar, Explorer, TopBar, StatusBar kept).
2. **Styling:** SCSS only — port codedive's design tokens. No Tailwind (original constraint holds).
3. **Visualization style:** Match codedive's clean look — bypass the rough.js sketch pass.
   Rough renderer stays in the repo behind a theme/renderer flag; nothing deleted.
4. **Panels:** Editor + visualization stay side-by-side. The inspect panels live in ONE
   codedive-style tabbed dock (existing BottomDock, restyled).
5. **Floating scene window → fixed panel:** SceneRendererHost + playback controls move into
   AppLayout's existing (currently unused) `canvas` slot. FloatingSceneWindow's drag/resize/
   pin/minimize logic is retired.

## Design Tokens (`apps/web/src/styles/variables.scss`)

Extracted from codedive's compiled CSS:

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0c0c0c` | app background |
| `--bg-1` | `#141414` | panel background |
| `--bg-2` | `#1b1b1b` | inputs, cells, raised surfaces |
| `--border` | `#262626` | all 1px borders |
| `--fg` | `#e2e2e2` | primary text |
| `--fg-dim` | `#6b6b6b` | secondary text, inactive tabs |
| `--accent` | `#f5a623` | ONLY active/selected/primary states |
| `--green` | `#00c758` | success, sorted/visited |
| `--yellow` | `#fac800` | compare |
| `--red` | `#fb2c36` | error, swap |
| `--blue` | `#3080ff` | info, active element |

Typography: **JetBrains Mono** (self-hosted woff2 in `apps/web/public/fonts/`, declared in
`fonts.scss` — offline constraint). Scale: 9–11px uppercase `letter-spacing: 0.1em` mono labels,
12–13px controls, 13–14px body/code. `font-variant-numeric: tabular-nums` for counters.

Shape/motion: 4px border radius (`rounded`), 1px solid borders, `transition: all 150ms
cubic-bezier(0.4, 0, 0.2, 1)`. Hover pattern: `border-border → border-fg`, `text-fg-dim → text-fg`.

## Components

### Layout chrome (restyle only — structure unchanged)
- **TopBar** (`app_layout.scss`, `topbar_actions.scss`, `toolbar_selectors.scss`): 44px height,
  `--bg` with bottom `--border`. Brand in mono. Selectors/actions become codedive mono pill
  buttons (`border-border`, 11px, hover border-fg; primary Run button amber).
- **ActivityBar**: `--bg`, dim icons, amber left-indicator on active.
- **ExplorerPanel**: `--bg-1`, 11px uppercase section headers in `--fg-dim`, rows hover `--bg-2`.
- **InspectorPanel**: same treatment as Explorer.
- **StatusBar**: 24px, `--bg`, top border, 10–11px mono `--fg-dim`, amber highlights for state.
- **AlgorithmPanel / selectors**: algorithm entries get codedive-style tag pills
  (rounded-full, 11px mono, `border-border`; selected = `border-accent/50 text-accent bg-accent/10`).

### Tabbed inspect dock (existing `BottomDock` — restyle)
- Keep the six tabs (Timeline, Variables, Statistics, Errors, Console, Call Stack) and all
  existing wiring (error badge, liveStats side panel).
- Tab strip becomes codedive's pattern: uppercase 10–11px mono, `tracking-widest`,
  inactive `--fg-dim`, active `--accent` with 2px accent top-border, hover `--fg`.
- Errors tab keeps its count badge (red, mono).

### Fixed scene panel (replaces FloatingSceneWindow)
- New thin component `ScenePanel` (or direct composition in `App.tsx`): renders
  `SceneRendererHost` + playback controls in AppLayout's `canvas` slot, with a codedive-style
  panel header ("VISUAL" 10px uppercase mono label + border).
- `FloatingSceneWindow.tsx`, `FloatingSceneWindow.scss`, and the
  `algoviz_floating_scene_position` localStorage key are retired (files deleted; git history
  preserves them).
- `FloatingPlaybackBar` is repurposed as the in-panel playback bar: backdrop-blur pill,
  bottom-center of the scene panel.

### Playback controls
- codedive-style: round bordered icon buttons (~40–48px), play/pause filled amber with dark
  glyph; step back/forward outlined; step counter `current / total` in tabular-nums mono;
  SpeedControl as a minimal mono select/segments.

### Monaco editor
- Custom theme `codedive-dark` registered in `CodeEditor.tsx`: bg `#0c0c0c`, line highlight
  `#141414`, selection `#26262680`, amber cursor/accents, muted syntax palette that keeps
  `--fg` for identifiers. Active-line (execution) decoration: amber left border + `#f5a62314` fill.

### Clean visualization (`packages/renderer` + `packages/scene` tokens)
- Renderer selection: use `SvgRenderer` (crisp) instead of `RoughRenderer` sketch pass.
  Switch is a single theme/config flag; RoughRenderer code remains.
- Palette (`ExcalidrawTheme.ts` / `ColorPalette.ts` / `scene/styles/tokens.ts` — new dark theme):
  - cell fill `#1b1b1b`, stroke `#262626` (1px, 4px radius), value text mono `#e2e2e2`
  - compare = `#fac800`, swap = `#fb2c36`, sorted/visited = `#00c758`,
    active element = amber `#f5a623` outline
  - pointers (i, j, left, right…): small amber mono labels with thin arrows
  - matrix/recursion-tree/stack/queue/hashmap renderers use the same tokens.
- `SceneRendererHost.scss` (687 lines) recolored to the token set; dark canvas `--bg`.

## Error handling / edge cases

- Fonts self-hosted → no network dependency (offline constraint intact).
- Old localStorage floating-window key: ignored (read code removed); no migration needed.
- Contrast: `--fg-dim #6b6b6b` on `#0c0c0c` ≈ 4.6:1 — used only for secondary text; primary
  text/values use `--fg`. Semantic colors checked against `--bg-2` cell fills.
- Errors remain visually loud: red badge + red text in dock, ErrorOccurred steps render
  red state in scene (unchanged pipeline behavior).

## Testing

Per original project constraint there is no test suite. Verification is manual:
run `pnpm dev`, load BubbleSort + one C++ upload, confirm play/pause/scrub/breakpoints,
error path (OOB), matrix + recursion-tree rendering, and that every panel/tab renders
legibly in the new theme. `pnpm build` + typecheck must pass.

## Out of scope

- No landing/browse page, no routing changes.
- No Tailwind, no new runtime dependencies (fonts are assets, not deps).
- No changes to packages/core, packages/algorithms, packages/parser, stores, hooks, services.
- Light theme: not in this pass.
