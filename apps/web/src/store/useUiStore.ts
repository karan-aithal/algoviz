import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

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

// While a cloud workspace is loaded, only device prefs may reach the local copy;
// layout, notepad and annotation belong to the workspace.
let cloudLoaded = false;

export const useUiStore = create<UiStore>()(
  persist(
    (set) => ({
      ...UI_DEFAULTS,

      set: (key, value) => set({ [key]: value } as Pick<UiState, typeof key>),

      toggleCollapsed: (key) =>
        set((s) => ({ collapsed: { ...s.collapsed, [key]: !s.collapsed[key] } })),

      replaceAll: (next) => set({ ...UI_DEFAULTS, ...next }),
    }),
    {
      name: "algoviz-ui",
      storage: createJSONStorage(() => ({
        getItem: (key) => localStorage.getItem(key),
        setItem: (key, value) => {
          if (!cloudLoaded) return localStorage.setItem(key, value);
          const { fontSize, wordWrap, minimapEnabled } = JSON.parse(value).state as UiState;
          const local = JSON.parse(localStorage.getItem(key) ?? '{"state":{},"version":0}');
          Object.assign(local.state, { fontSize, wordWrap, minimapEnabled });
          localStorage.setItem(key, JSON.stringify(local));
        },
        removeItem: (key) => localStorage.removeItem(key),
      })),
    }
  )
);

/** Call before putting a cloud workspace's view state in the store. */
export function holdCloudUi() {
  cloudLoaded = true;
}

/** Swap the cloud workspace's view state back out for this browser's own. */
export function restoreLocalUi() {
  if (!cloudLoaded) return;
  // Reset first, so fields this browser never stored don't keep cloud values.
  const { fontSize, wordWrap, minimapEnabled } = useUiStore.getState();
  useUiStore.setState({ ...UI_DEFAULTS, fontSize, wordWrap, minimapEnabled });
  cloudLoaded = false;
  void useUiStore.persist.rehydrate(); // synchronous for localStorage
}
