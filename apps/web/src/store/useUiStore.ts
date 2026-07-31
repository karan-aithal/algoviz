import { create } from "zustand";
import { persist } from "zustand/middleware";

/** View state that survives a reload and travels with a cloud workspace:
 *  panel sizes, which explorer sections are collapsed, the scratch notepad and
 *  the freehand annotation layer. Nothing here feeds back into a run. */
export interface UiState {
  explorerWidth: number;
  /** null until the user drags the editor/canvas divider — before that the two
   *  panels use the flex-based 45/55 default in AppLayout. */
  editorWidth: number | null;
  inspectorConceptHeight: number;
  inspectorVarsHeight: number;
  collapsed: Record<string, boolean>;
  notepad: string;
  /** Annotation canvas as a PNG data URL. */
  annotation: string | null;
  /** Editor prefs — device-local, deliberately excluded from workspace sync
   *  (see lib/workspace.ts) so switching/loading a workspace never stomps them. */
  fontSize: number;
  wordWrap: "off" | "on";
  minimapEnabled: boolean;
}

interface UiStore extends UiState {
  set<K extends keyof UiState>(key: K, value: UiState[K]): void;
  toggleCollapsed(key: string): void;
  replaceAll(next: Partial<UiState>): void;
}

export const UI_DEFAULTS: UiState = {
  explorerWidth: 260,
  editorWidth: null,
  inspectorConceptHeight: 280,
  inspectorVarsHeight: 180,
  collapsed: { "built-in": true },
  notepad: "",
  annotation: null,
  fontSize: 13,
  wordWrap: "off",
  minimapEnabled: false,
};

export const useUiStore = create<UiStore>()(
  persist(
    (set) => ({
      ...UI_DEFAULTS,

      set: (key, value) => set({ [key]: value } as Pick<UiState, typeof key>),

      toggleCollapsed: (key) =>
        set((s) => ({ collapsed: { ...s.collapsed, [key]: !s.collapsed[key] } })),

      replaceAll: (next) => set({ ...UI_DEFAULTS, ...next }),
    }),
    { name: "algoviz-ui" }
  )
);
