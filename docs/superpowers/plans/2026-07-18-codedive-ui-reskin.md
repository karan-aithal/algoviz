# codedive-Style UI Reskin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the AlgoViz web app to the codedive.in design language (near-black dark theme, amber accent, JetBrains Mono, minimal borders) with zero functional changes, and replace the floating scene window with a fixed side-by-side scene panel.

**Architecture:** The app's SCSS is token-driven (`variables.scss` `$vars` used across all component stylesheets), so Task 1 re-values the tokens for an instant global reskin; later tasks apply codedive's specific component patterns (tab strips, pill buttons, round playback buttons, Monaco theme, scene colors). One structural change: `FloatingSceneWindow` is retired and `SceneRendererHost` moves into `AppLayout`'s existing `canvas` slot.

**Tech Stack:** React 19 + Vite + SCSS (no Tailwind), Monaco editor, Zustand. Spec: `docs/superpowers/specs/2026-07-18-codedive-ui-reskin-design.md`.

## Global Constraints

- **No Tailwind. No new runtime dependencies.** Fonts are static assets in `apps/web/public/fonts/`.
- **Zero functional changes:** no edits to stores, hooks, services, `packages/core|algorithms|parser`, or component props/APIs (exception: `FloatingSceneWindow` is deleted per spec).
- **Offline capable:** no CDN/network fetches at runtime; fonts self-hosted.
- **Palette (exact values):** bg `#0c0c0c`, bg-1 `#141414`, bg-2 `#1b1b1b`, border `#262626`, fg `#e2e2e2`, fg-dim `#6b6b6b`, accent `#f5a623`, green `#00c758`, yellow `#fac800`, red `#fb2c36`, blue `#3080ff`.
- **Verification command:** `pnpm build` from repo root (runs `tsc -b && vite build` for apps/web). There is no test suite (project constraint); every task ends with a successful build + commit.
- All work on a feature branch `ui/codedive-reskin` (Task 1 creates it).

---

### Task 1: Design tokens + fonts

**Files:**
- Modify: `apps/web/src/styles/variables.scss` (full replace of values, keep every existing `$var` name)
- Modify: `apps/web/src/styles/fonts.scss` (add JetBrains Mono @font-face)
- Modify: `apps/web/src/styles/globals.scss` (body font/background)
- Create: `apps/web/public/fonts/JetBrainsMono-Regular.woff2`, `JetBrainsMono-Medium.woff2`, `JetBrainsMono-SemiBold.woff2` (downloaded once at build-authoring time)

**Interfaces:**
- Produces: every existing `$var` keeps its name with a new value, plus new aliases `$bg, $bg-1, $bg-2, $fg, $fg-dim, $accent, $green, $yellow, $red, $blue, $transition` used by later tasks.

- [ ] **Step 1: Create branch**

```bash
cd "/home/xlr8/2CODE/Untitled Folder/algoviz" && git checkout -b ui/codedive-reskin
```

- [ ] **Step 2: Download JetBrains Mono woff2 (one-time, assets committed)**

```bash
mkdir -p apps/web/public/fonts
base=https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/webfonts
curl -fL "$base/JetBrainsMono-Regular.woff2"  -o apps/web/public/fonts/JetBrainsMono-Regular.woff2
curl -fL "$base/JetBrainsMono-Medium.woff2"   -o apps/web/public/fonts/JetBrainsMono-Medium.woff2
curl -fL "$base/JetBrainsMono-SemiBold.woff2" -o apps/web/public/fonts/JetBrainsMono-SemiBold.woff2
ls -la apps/web/public/fonts
```
Expected: three .woff2 files, each ~90–120KB. (If offline, note it and continue — the stack falls back to local "JetBrains Mono"/ui-monospace; leave the @font-face rules in place.)

- [ ] **Step 3: Rewrite `apps/web/src/styles/variables.scss`**

Replace the entire file with (every pre-existing `$var` name preserved so no other file breaks):

```scss
// ── codedive design tokens ─────────────────────────────────────────────
// Core palette (spec: docs/superpowers/specs/2026-07-18-codedive-ui-reskin-design.md)
$bg:      #0c0c0c; // app background
$bg-1:    #141414; // panels
$bg-2:    #1b1b1b; // inputs, cells, raised surfaces
$fg:      #e2e2e2;
$fg-dim:  #6b6b6b;
$accent:  #f5a623; // ONLY active/selected/primary
$green:   #00c758;
$yellow:  #fac800;
$red:     #fb2c36;
$blue:    #3080ff;

$transition: all 150ms cubic-bezier(0.4, 0, 0.2, 1);

// ── Legacy token names, re-valued (keep names — used across all SCSS) ──
$color-bg: $bg;
$color-border: #262626;
$color-active-line: rgba(245, 166, 35, 0.08); // amber wash

$spacing-sm: 8px;
$spacing-md: 16px;

$surface: $bg;
$surface-dim: $bg;
$surface-bright: #2e2e2e;
$surface-container-lowest: #090909;
$surface-container-low: $bg-1;
$surface-container: $bg-2;
$surface-container-high: #1f1f1f;
$surface-container-highest: #262626;
$surface-variant: #1f1f1f;

$editor-bg: $bg;
$sidebar-bg: $bg-1;
$border: #262626;
$border-strong: #3a3a3a;

$on-surface: $fg;
$on-surface-variant: #9a9a9a;
$outline: $fg-dim;
$outline-variant: #333333;

$primary: $accent;
$on-primary: #0c0c0c;
$primary-container: $accent;
$on-primary-container: #0c0c0c;

$secondary: $green;
$on-secondary: #002b10;
$secondary-container: #00381a;
$on-secondary-container: #7dffb0;

$tertiary: $yellow;
$on-tertiary: #2b2000;
$tertiary-container: #a36100;
$tertiary-fixed: $yellow;
$primary-fixed-dim: $accent;

$error: $red;
$on-error: #ffffff;
$error-container: #4a0308;

// Monaco-adjacent syntax hints (muted, codedive-ish)
$code-keyword: #f5a623;
$code-type: #00b7d7;
$code-string: #00c758;
$code-comment: #6b6b6b;
$code-number: #fac800;
$code-function: #e2e2e2;
$code-variable: #e2e2e2;

$font-ui: "JetBrains Mono", "Geist Mono", ui-monospace, monospace;
$font-code: "JetBrains Mono", ui-monospace, monospace;

$size-body-sm: 12px;
$size-body-md: 13px;
$size-code-sm: 12px;
$size-code-md: 13px;
$size-label-xs: 11px;
$size-headline-sm: 15px;

$unit: 4px;
$sp-xs: 4px;
$sp-sm: 8px;
$sp-md: 12px;
$sp-lg: 16px;

$sidebar-width: 260px;
$activity-bar-width: 48px;
$radius: 4px; // codedive rounded corners

// ── Shared codedive patterns ───────────────────────────────────────────
// Uppercase micro-label (tab strips, panel headers)
@mixin mono-label($size: 10px) {
  font-family: $font-code;
  font-size: $size;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

// Bordered mono pill button (topbar actions, selectors)
@mixin pill-button {
  font-family: $font-code;
  font-size: 11px;
  color: $fg-dim;
  background: transparent;
  border: 1px solid $color-border;
  border-radius: $radius;
  padding: 4px 8px;
  cursor: pointer;
  transition: $transition;
  &:hover { color: $fg; border-color: $fg-dim; }
  &:disabled { opacity: 0.4; cursor: default; }
}
```

- [ ] **Step 4: Add JetBrains Mono to `apps/web/src/styles/fonts.scss`**

Append after the existing Excalifont block (keep Excalifont — rough renderer stays available):

```scss
/* JetBrains Mono — self-hosted, offline (codedive UI font). */
@font-face {
  font-family: "JetBrains Mono";
  src: url("/fonts/JetBrainsMono-Regular.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: "JetBrains Mono";
  src: url("/fonts/JetBrainsMono-Medium.woff2") format("woff2");
  font-weight: 500;
  font-display: swap;
}
@font-face {
  font-family: "JetBrains Mono";
  src: url("/fonts/JetBrainsMono-SemiBold.woff2") format("woff2");
  font-weight: 600;
  font-display: swap;
}
```

- [ ] **Step 5: Update `globals.scss` body block**

In `apps/web/src/styles/globals.scss`, replace:

```scss
body {
  margin: 0;
  background: $color-bg;
  font-family: system-ui, sans-serif;
}
```

with:

```scss
body {
  margin: 0;
  background: $bg;
  color: $fg;
  font-family: $font-ui;
  -webkit-font-smoothing: antialiased;
}
```

- [ ] **Step 6: Build**

```bash
pnpm build
```
Expected: completes without errors (SCSS compiles, tsc passes).

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/styles/variables.scss apps/web/src/styles/fonts.scss apps/web/src/styles/globals.scss apps/web/public/fonts
git commit -m "feat(ui): codedive design tokens + self-hosted JetBrains Mono"
```

---

### Task 2: Fixed scene panel replaces FloatingSceneWindow

**Files:**
- Create: `apps/web/src/components/renderers/ScenePanel.tsx`
- Create: `apps/web/src/styles/ScenePanel.scss`
- Modify: `apps/web/src/App.tsx` (swap FloatingSceneWindow → canvas slot)
- Modify: `apps/web/src/styles/app_layout.scss` (center becomes side-by-side row)
- Delete: `apps/web/src/components/renderers/FloatingSceneWindow.tsx`, `apps/web/src/styles/FloatingSceneWindow.scss`

**Interfaces:**
- Consumes: `SceneRendererHost({ outputLines })`, `FloatingPlaybackBar({ children })` — both unchanged.
- Produces: `ScenePanel({ outputLines?: string[]; children?: React.ReactNode })` — same prop shape FloatingSceneWindow had, rendered in `AppLayout`'s `canvas` slot.

- [ ] **Step 1: Create `apps/web/src/components/renderers/ScenePanel.tsx`**

```tsx
import { SceneRendererHost } from "./SceneRendererHost";
import { FloatingPlaybackBar } from "../controls/FloatingPlaybackBar";
import "../../styles/ScenePanel.scss";

export function ScenePanel({
  outputLines = [],
  children, // playback controls
}: {
  outputLines?: string[];
  children?: React.ReactNode;
}) {
  return (
    <div className="scene-panel">
      <div className="scene-panel__header">
        <span className="scene-panel__title">Visual</span>
      </div>
      <div className="scene-panel__content">
        <SceneRendererHost outputLines={outputLines} />
      </div>
      {children && <FloatingPlaybackBar>{children}</FloatingPlaybackBar>}
    </div>
  );
}
```

- [ ] **Step 2: Create `apps/web/src/styles/ScenePanel.scss`**

```scss
@use "./variables" as *;

.scene-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: $bg;

  &__header {
    display: flex;
    align-items: center;
    height: 32px;
    padding: 0 $sp-md;
    border-bottom: 1px solid $color-border;
    flex-shrink: 0;
  }

  &__title {
    @include mono-label(10px);
    color: $fg-dim;
  }

  &__content {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }
}
```

- [ ] **Step 3: Rewire `App.tsx`**

Remove the import `FloatingSceneWindow` and add `ScenePanel`:

```tsx
import { ScenePanel } from "./components/renderers/ScenePanel";
```

In the return JSX: delete the trailing block

```tsx
      {/* Floating Scene Window - independent, draggable */}
      <FloatingSceneWindow outputLines={Array.from(outputLines)}>
        <PlaybackControls engineRef={engineRef} />
        <div className="floating-playback-bar__divider" />
        <SpeedControl engineRef={engineRef} />
      </FloatingSceneWindow>
```

and the wrapping fragment `<>...</>` (AppLayout is now the sole root), then pass the scene panel via the canvas slot:

```tsx
      <AppLayout
        /* ...existing props unchanged... */
        canvas={
          <ScenePanel outputLines={Array.from(outputLines)}>
            <PlaybackControls engineRef={engineRef} />
            <div className="floating-playback-bar__divider" />
            <SpeedControl engineRef={engineRef} />
          </ScenePanel>
        }
        /* ...existing props unchanged... */
      />
```

- [ ] **Step 4: Side-by-side center in `app_layout.scss`**

Replace the `&__center`, `&__editor`, `&__canvas` blocks with:

```scss
  &__center {
    flex: 1;
    display: flex;
    flex-direction: row;
    min-width: 0;
    overflow: hidden;
  }

  &__editor {
    flex: 1 1 45%;
    min-width: 280px;
    background: $editor-bg;
    overflow: auto;
    display: flex;
    flex-direction: column;

    &:not(:only-child) {
      border-right: 1px solid $border;
    }
  }

  &__canvas {
    flex: 1 1 55%;
    min-width: 280px;
    background: $bg;
    position: relative;
    overflow: hidden;
  }
```

- [ ] **Step 5: Delete the floating window**

```bash
git rm apps/web/src/components/renderers/FloatingSceneWindow.tsx apps/web/src/styles/FloatingSceneWindow.scss
```

- [ ] **Step 6: Build**

```bash
pnpm build
```
Expected: passes. If tsc flags unused imports in `App.tsx` (`FloatingSceneWindow`), remove them.

- [ ] **Step 7: Manual smoke check**

```bash
pnpm dev
```
Open the app: editor left, scene panel right with "VISUAL" header, playback bar floating at panel bottom. No floating window. Play a run; scene updates.

- [ ] **Step 8: Commit**

```bash
git add -A apps/web/src
git commit -m "feat(ui): fixed scene panel in canvas slot, retire FloatingSceneWindow"
```

---

### Task 3: codedive tab strip for BottomDock + playback bar pill

**Files:**
- Modify: `apps/web/src/styles/BottomDock.scss` (full replace)
- Modify: `apps/web/src/styles/FloatingPlaybackBar.scss` (full replace)

**Interfaces:**
- Consumes: `BottomDock.tsx` class names (`bottom-dock`, `__tabs`, `__tab`, `__tab--active`, `__tab--errors`, `__error-badge`, `__content`, `__main`, `__side`, `__empty`) — component file untouched.

- [ ] **Step 1: Replace `apps/web/src/styles/BottomDock.scss`**

```scss
@use "./variables" as *;

.bottom-dock {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: $bg;
  border-top: 1px solid $color-border;

  &__tabs {
    display: flex;
    align-items: stretch;
    flex-shrink: 0;
    border-bottom: 1px solid $color-border;
  }

  &__tab {
    @include mono-label(10px);
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    color: $fg-dim;
    background: transparent;
    border: none;
    border-top: 2px solid transparent;
    cursor: pointer;
    transition: $transition;

    &:hover { color: $fg; }

    &--active {
      color: $accent;
      border-top-color: $accent;
      background: $bg-1;
    }

    &--errors { color: $red; }
  }

  &__error-badge {
    font-family: $font-code;
    font-size: 9px;
    line-height: 1;
    padding: 2px 5px;
    border-radius: 999px;
    background: $red;
    color: #fff;
  }

  &__content {
    flex: 1;
    display: flex;
    min-height: 0;
  }

  &__main {
    flex: 1;
    min-width: 0;
    overflow: auto;
    background: $bg-1;
  }

  &__side {
    width: 220px;
    flex-shrink: 0;
    border-left: 1px solid $color-border;
    background: $bg-1;
    overflow: auto;
  }

  &__empty {
    @include mono-label(11px);
    color: $fg-dim;
    padding: $sp-lg;
  }
}
```

- [ ] **Step 2: Replace `apps/web/src/styles/FloatingPlaybackBar.scss`**

```scss
@use "./variables" as *;

.floating-playback-bar {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: $sp-sm;
  padding: 6px 10px;
  border: 1px solid $color-border;
  border-radius: 999px;
  background: rgba(20, 20, 20, 0.85);
  backdrop-filter: blur(8px);
  z-index: 5;

  &__divider {
    width: 1px;
    height: 20px;
    background: $color-border;
  }
}
```

- [ ] **Step 3: Build + commit**

```bash
pnpm build
git add apps/web/src/styles/BottomDock.scss apps/web/src/styles/FloatingPlaybackBar.scss
git commit -m "feat(ui): codedive tab strip for bottom dock, blur pill playback bar"
```

---

### Task 4: Playback controls + speed control

**Files:**
- Modify: `apps/web/src/styles/PlaybackControls.scss` (full replace)
- Modify: `apps/web/src/styles/SpeedControl.scss` (full replace)

**Interfaces:**
- Consumes: `PlaybackControls.tsx` markup — buttons + `.playback-controls__counter` span; `SpeedControl.tsx` root class `.speed-control` (verify actual root class name in the file before writing; adjust the selector to match, do not rename in TSX).

- [ ] **Step 1: Replace `apps/web/src/styles/PlaybackControls.scss`**

```scss
@use "./variables" as *;

.playback-controls {
  display: flex;
  align-items: center;
  gap: 6px;

  button {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: $fg-dim;
    background: transparent;
    border: 1px solid $color-border;
    border-radius: 50%;
    cursor: pointer;
    transition: $transition;

    &:hover:not(:disabled) { color: $fg; border-color: $fg-dim; }
    &:disabled { opacity: 0.35; cursor: default; }

    // Play/Pause is the 3rd control — primary, filled amber
    &:nth-child(3) {
      width: 40px;
      height: 40px;
      background: $accent;
      border-color: $accent;
      color: #0c0c0c;

      &:hover:not(:disabled) { background: lighten($accent, 6%); color: #0c0c0c; }
      &:disabled { opacity: 0.35; }
    }
  }

  &__counter {
    font-family: $font-code;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: $fg-dim;
    margin-left: 6px;
    white-space: nowrap;
  }
}
```

- [ ] **Step 2: Replace `apps/web/src/styles/SpeedControl.scss`**

First `cat apps/web/src/components/controls/SpeedControl.tsx` to confirm the root class and inner elements, then style with the same vocabulary (keep every existing class selector name found in the TSX):

```scss
@use "./variables" as *;

.speed-control {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: $font-code;
  font-size: 10px;
  color: $fg-dim;

  select, input, button {
    font-family: $font-code;
    font-size: 11px;
    color: $fg;
    background: $bg-2;
    border: 1px solid $color-border;
    border-radius: $radius;
    padding: 2px 6px;
    transition: $transition;

    &:hover { border-color: $fg-dim; }
    &:focus { outline: none; border-color: $accent; }
  }
}
```

- [ ] **Step 3: Build + commit**

```bash
pnpm build
git add apps/web/src/styles/PlaybackControls.scss apps/web/src/styles/SpeedControl.scss
git commit -m "feat(ui): codedive round playback buttons + minimal speed control"
```

---

### Task 5: Chrome restyle — topbar, activity bar, explorer, inspector, status bar, selectors

**Files:**
- Modify: `apps/web/src/styles/app_layout.scss`
- Modify: `apps/web/src/styles/topbar_actions.scss`
- Modify: `apps/web/src/styles/toolbar_selectors.scss`
- Modify: `apps/web/src/styles/ActivityBar.scss`
- Modify: `apps/web/src/styles/ExplorerPanel.scss`
- Modify: `apps/web/src/styles/InspectorPanel.scss`
- Modify: `apps/web/src/styles/StatusBar.scss`

**Interfaces:**
- Consumes: tokens + mixins from Task 1 (`$bg, $bg-1, $fg, $fg-dim, $accent, $color-border, $radius, $transition, mono-label, pill-button`). No TSX changes; selectors keep their existing class names.

**Method (applies to each file):** read the file; it already uses `$vars`, so colors largely updated by Task 1. Then apply this mapping — replace any remaining hardcoded literal on the left with the token on the right, and apply the pattern rules below:

| Replace literal | With |
|---|---|
| `#1e1e1e`, `#252526`, `#131313`, `#202020`, `#0e0e0e` | `$bg` / `$bg-1` / `$bg-2` (by role: app bg / panel / raised) |
| `#333333`, `#454545`, `#1a1a1a` | `$color-border` |
| `#e5e2e1`, `#c0c7d3`, `#d4d4d4`, `#fff` (text) | `$fg` |
| `#8a919d`, `#858585`, greys used for muted text | `$fg-dim` |
| `#007acc`, `#9fcaff`, any blue accents | `$accent` |
| `border-radius: 0`(or hard 2px/3px) | `border-radius: $radius` |
| any `transition: ...` | `transition: $transition` |

**Pattern rules per component:**

- `app_layout.scss` — `&__topbar`: `height: 44px; background: $bg; border-bottom: 1px solid $color-border; padding: 0 $sp-md;`. `&__brand`: `@include mono-label(11px); color: $fg; font-weight: 600;`. `&__status-bar`: `height: 24px; background: $bg; border-top: 1px solid $color-border;`.
- `topbar_actions.scss` — every button gets `@include pill-button;`. The primary Run button (find its modifier class in `TopBarActions.tsx`) overrides: `color: #0c0c0c; background: $accent; border-color: $accent; font-weight: 600; &:hover { background: #ffb63f; }`. Input fields: `background: $bg-2; border: 1px solid $color-border; border-radius: $radius; color: $fg; font-family: $font-code; font-size: 12px; &:focus { border-color: $accent; outline: none; }`.
- `toolbar_selectors.scss` — selects/buttons: `@include pill-button;`; selected state: `color: $accent; border-color: rgba(245, 166, 35, 0.5); background: rgba(245, 166, 35, 0.1);` (codedive's selected-pill pattern).
- `ActivityBar.scss` — `background: $bg; border-right: 1px solid $color-border;` icons `color: $fg-dim;` hover `color: $fg;` active item: `color: $fg;` plus `box-shadow: inset 2px 0 0 $accent;` (amber left indicator).
- `ExplorerPanel.scss` / `InspectorPanel.scss` — panel `background: $bg-1;`; section headers `@include mono-label(10px); color: $fg-dim; padding: $sp-sm $sp-md;`; rows `font-size: 12px; border-radius: $radius; &:hover { background: $bg-2; }`; selected row `color: $accent; background: rgba(245, 166, 35, 0.08);`.
- `StatusBar.scss` — `@include mono-label(10px); color: $fg-dim; background: $bg;` state highlights use `$green`/`$red`/`$accent` (map from whatever colors currently mark ok/error/busy).

- [ ] **Step 1: Apply mapping + patterns to `app_layout.scss`, `topbar_actions.scss`, `toolbar_selectors.scss`**
- [ ] **Step 2: Apply mapping + patterns to `ActivityBar.scss`, `ExplorerPanel.scss`, `InspectorPanel.scss`, `StatusBar.scss`**
- [ ] **Step 3: Build + visual smoke**

```bash
pnpm build && pnpm dev
```
Expected: slim 44px topbar, amber Run button, dim mono chrome; no light/blue remnants anywhere in the shell.

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/styles
git commit -m "feat(ui): codedive chrome — topbar, activity bar, panels, status bar"
```

---

### Task 6: Monaco `codedive-dark` theme

**Files:**
- Modify: `apps/web/src/components/panels/CodeEditor.tsx`
- Modify: `apps/web/src/styles/CodeEditor.scss` (mapping table from Task 5 applies)

**Interfaces:**
- Consumes: existing `defineTheme("algoviz-dark", ...)` call in `handleMount`.
- Produces: theme id stays `"algoviz-dark"` (avoids touching the `theme=` prop), values become codedive.

- [ ] **Step 1: Replace the `defineTheme` block in `CodeEditor.tsx`**

```tsx
      monaco.editor.defineTheme("algoviz-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "keyword",   foreground: "f5a623" },
          { token: "type",      foreground: "00b7d7" },
          { token: "comment",   foreground: "6b6b6b", fontStyle: "italic" },
          { token: "number",    foreground: "fac800" },
          { token: "string",    foreground: "00c758" },
          { token: "delimiter", foreground: "e2e2e2" },
        ],
        colors: {
          "editor.background":                 "#0c0c0c",
          "editor.foreground":                 "#e2e2e2",
          "editor.lineHighlightBackground":    "#141414",
          "editor.lineHighlightBorder":        "#141414",
          "editorLineNumber.foreground":       "#6b6b6b",
          "editorLineNumber.activeForeground": "#f5a623",
          "editorCursor.foreground":           "#f5a623",
          "editor.selectionBackground":        "#26262680",
          "editor.inactiveSelectionBackground":"#26262650",
          "editorGutter.background":           "#0c0c0c",
          "editorWidget.background":           "#141414",
          "editorWidget.border":               "#262626",
        },
      });
```

- [ ] **Step 2: Update editor font + overview ruler**

In the `<Editor options={{...}}>`, change:

```tsx
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
```

In `applyLineDecoration`, change the overview ruler color:

```tsx
            overviewRuler: { color: "#f5a623", position: monaco.editor.OverviewRulerLane.Full },
```

- [ ] **Step 3: Build + verify active-line amber highlight during playback, then commit**

```bash
pnpm build
git add apps/web/src/components/panels/CodeEditor.tsx apps/web/src/styles/CodeEditor.scss
git commit -m "feat(ui): codedive-dark Monaco theme"
```

---

### Task 7: Clean visualization — scene colors

**Files:**
- Modify: `apps/web/src/styles/SceneRendererHost.scss` (687 lines — mapping pass, plus state colors below)
- Modify: `packages/renderer/src/themes/ExcalidrawTheme.ts`

**Interfaces:**
- Consumes: `SceneRendererHost.tsx` state classes: `scene-host__bar--compare|swap|sorted|active|error` (and cell/array/matrix/stack/queue/hashmap classes present in the SCSS).
- Note: the web app renders scenes via React DOM + this SCSS (packages/renderer's RoughRenderer is not in the apps/web path — nothing to disable; updating `ExcalidrawTheme.ts` keeps the packages/renderer palette consistent for any consumer).

- [ ] **Step 1: Update `packages/renderer/src/themes/ExcalidrawTheme.ts`**

```ts
export const HIGHLIGHT_COLORS: Record<string, string> = {
  compare: "#fac800",
  swap: "#fb2c36",
  sorted: "#00c758",
  active: "#f5a623",
  error: "#fb2c36",
};

export const DEFAULT_BOX_COLOR = "#1b1b1b";
export const DEFAULT_STROKE_COLOR = "#262626";
```

- [ ] **Step 2: Recolor `SceneRendererHost.scss`**

Apply the Task 5 mapping table for all base surfaces/text, then set the state classes wherever they appear (bars, cells, matrix cells):

```scss
// state colors (apply to every --compare/--swap/--sorted/--active/--error modifier)
// compare: background rgba(250,200,0,0.15); border-color: #fac800; color: #fac800;
// swap:    background rgba(251,44,54,0.15); border-color: #fb2c36; color: #fb2c36;
// sorted:  background rgba(0,199,88,0.15);  border-color: #00c758; color: #00c758;
// active:  border-color: #f5a623; box-shadow: 0 0 0 1px #f5a623;
// error:   same as swap;
```

Base cell/box pattern (default, non-highlighted): `background: $bg-2; border: 1px solid $color-border; border-radius: $radius; color: $fg; font-family: $font-code; font-variant-numeric: tabular-nums;`. Pointer labels (i, j, …): `color: $accent; font-family: $font-code; font-size: 10px;`. Index labels under cells: `color: $fg-dim; font-size: 9px;`. Canvas background: `$bg`. If the file uses Excalifont / hand-drawn styling (rotated transforms, sketch shadows), remove those declarations from the default path — clean look per spec.

- [ ] **Step 3: Build + visual verify all renderers**

```bash
pnpm build && pnpm dev
```
Run BubbleSort (array), plus one each of stack/queue/hashmap/matrix if sample algorithms exist. Colors: yellow compare, red swap, green sorted, amber active outline.

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/styles/SceneRendererHost.scss packages/renderer/src/themes/ExcalidrawTheme.ts
git commit -m "feat(ui): clean codedive-style scene rendering colors"
```

---

### Task 8: Remaining panels + final sweep

**Files:**
- Modify: `apps/web/src/styles/TimelinePanel.scss`, `StatisticsPanel.scss`, `ErrorPanel.scss`, `CodePanel.scss`, `CodeEditor.scss` (if not done in Task 6), `App.scss`, `apps/web/src/App.css`, `apps/web/src/index.css`

**Interfaces:** tokens/mixins from Task 1 only.

- [ ] **Step 1: Mapping pass over the listed files** (same table as Task 5). Specific patterns:
  - `TimelinePanel.scss`: track `background: $bg-2;`, progress/scrubber fill `$accent`, breakpoint markers `$red`, step tick text 10px mono `$fg-dim`.
  - `StatisticsPanel.scss`: stat labels `@include mono-label(10px); color: $fg-dim;`, values 13px mono `$fg` tabular-nums.
  - `ErrorPanel.scss`: rows 12px mono; error text `$red`, warnings `$yellow`; hover `background: $bg-2;`; line-number links `color: $accent; text-decoration: underline; text-underline-offset: 2px;`.
  - `App.css` / `index.css` / `App.scss`: replace any residual light-theme colors (`#fafafa`, `#fff3b0`, etc.) with tokens; `breakpoint-marker` background → `$red`.
- [ ] **Step 2: Grep for stragglers**

```bash
grep -rn --include='*.scss' --include='*.css' -iE '#(fafafa|ffffff|fff3b0|007acc|1e1e1e|252526|9fcaff|e6c44c)' apps/web/src || echo CLEAN
```
Expected: `CLEAN` (or only intentional matches, each justified).

- [ ] **Step 3: Build + commit**

```bash
pnpm build
git add -A apps/web/src
git commit -m "feat(ui): codedive restyle for timeline, statistics, error panels + sweep"
```

---

### Task 9: End-to-end verification

**Files:** none (verification only; fixes go in the task they belong to).

- [ ] **Step 1: Full manual pass** (`pnpm dev`):
  1. Pick a built-in algorithm → Run → play/pause/step/scrub/restart; active code line highlights amber.
  2. Debug mode → breakpoints pause.
  3. Paste/upload C++ (e.g. `maxSubArray.cpp` in repo root) → compile → visualize.
  4. Force a compile error → Errors tab shows red badge; jump-to-line works.
  5. Check matrix + recursion-tree rendering (2D algo, e.g. set-matrix-zeroes if available).
  6. Every dock tab (Timeline, Variables, Statistics, Errors, Console, Call Stack) renders legibly.
  7. Resize window ~1280px: no overlapping panels; scene panel min-width holds.
- [ ] **Step 2: `pnpm build` green.**
- [ ] **Step 3: Update `Issues.md`/`TREE.md` only if they reference FloatingSceneWindow** (`grep -l FloatingSceneWindow *.md` → edit matches).
- [ ] **Step 4: Final commit if anything changed; report results to user with screenshots if possible.**
