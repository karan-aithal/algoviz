import {
  holdCloudFiles,
  restoreLocalFiles,
  useFileStore,
  type VirtualFile,
  type VirtualFolder,
} from "../store/useFileStore";
import { useWorkspaceStore } from "../store/useWorkspaceStore";
import { supabase } from "./supabase";
import {
  holdCloudUi,
  restoreLocalUi,
  useUiStore,
  UI_DEFAULTS,
  type UiState,
} from "../store/useUiStore";

/** Shape of `workspaces.data`. Versioned so a future field rename can migrate
 *  old rows instead of dropping them. */
export interface WorkspaceData {
  v: 1;
  files: VirtualFile[]; // user files only — built-ins are regenerated client-side
  folders: VirtualFolder[];
  activeFileId: string | null;
  ui: Omit<UiState, "notepad" | "annotation" | "fontSize" | "wordWrap" | "minimapEnabled">;
  notepad: string;
  annotation: string | null;
}

export interface WorkspaceRow {
  id: string;
  owner_id: string;
  name: string;
  is_public: boolean;
  data: WorkspaceData | Record<string, never>;
  forked_from: string | null;
  created_at: string;
  updated_at: string;
}

/** Snapshot the live stores into a persistable blob. */
export function serializeWorkspace(): WorkspaceData {
  const f = useFileStore.getState();
  const u = useUiStore.getState();
  return {
    v: 1,
    files: f.files.filter((file) => !file.isBuiltIn),
    folders: f.folders,
    activeFileId: f.activeFileId,
    ui: {
      explorerWidth: u.explorerWidth,
      editorWidth: u.editorWidth,
      inspectorConceptHeight: u.inspectorConceptHeight,
      inspectorVarsHeight: u.inspectorVarsHeight,
      collapsed: u.collapsed,
    },
    notepad: u.notepad,
    annotation: u.annotation,
  };
}

/** Push a stored blob back into the live stores. Tolerates `{}` (a workspace
 *  created before anything was saved) and unknown versions by falling back to
 *  defaults rather than throwing mid-render. */
export function applyWorkspace(data: WorkspaceData | Record<string, never> | null) {
  const d = (data && "v" in data ? data : null) as WorkspaceData | null;

  holdCloudFiles();
  holdCloudUi();
  useFileStore.getState().replaceAll(d?.files ?? [], d?.folders ?? [], d?.activeFileId ?? null);
  // Editor prefs (fontSize/wordWrap/minimapEnabled) are device-local — carry the
  // live values forward instead of letting the UI_DEFAULTS spread reset them.
  const current = useUiStore.getState();
  useUiStore.getState().replaceAll({
    ...UI_DEFAULTS,
    ...(d?.ui ?? {}),
    notepad: d?.notepad ?? "",
    annotation: d?.annotation ?? null,
    fontSize: current.fontSize,
    wordWrap: current.wordWrap,
    minimapEnabled: current.minimapEnabled,
  });
}

const AUTOSAVE_MS = 1500;
let pending: ReturnType<typeof setTimeout> | null = null;

export const hasPendingSave = () => pending !== null;

export function scheduleSave() {
  if (pending) clearTimeout(pending);
  pending = setTimeout(() => void saveWorkspace(), AUTOSAVE_MS);
}

export async function saveWorkspace() {
  const { id, isOwner } = useWorkspaceStore.getState();
  if (!id || !isOwner) return;
  if (pending) { clearTimeout(pending); pending = null; }
  useWorkspaceStore.setState({ status: "saving" });
  const { error } = await supabase
    .from("workspaces")
    .update({ data: serializeWorkspace() })
    .eq("id", id);
  // The user may have moved on while the request was in flight.
  if (useWorkspaceStore.getState().id === id) {
    useWorkspaceStore.setState({ status: error ? "error" : "saved" });
  }
}

/** Save any pending edit, then drop the cloud workspace from the live stores.
 *  The snapshot is taken synchronously, before local files come back. */
export function leaveWorkspace() {
  const saving = pending ? saveWorkspace() : Promise.resolve();
  useWorkspaceStore.getState().reset();
  restoreLocalFiles();
  restoreLocalUi();
  return saving;
}

/** The locally-persisted files a signed-out session accumulated, for the
 *  one-time import prompt. Read straight from the zustand persist blob, since
 *  the store holds the cloud files while a workspace is loaded. */
export function readLocalFiles(): { files: VirtualFile[]; folders: VirtualFolder[] } {
  try {
    const raw = localStorage.getItem("algoviz-files");
    if (!raw) return { files: [], folders: [] };
    const parsed = JSON.parse(raw) as { state?: { files?: VirtualFile[]; folders?: VirtualFolder[] } };
    return {
      files: (parsed.state?.files ?? []).filter((f) => !f.isBuiltIn),
      folders: parsed.state?.folders ?? [],
    };
  } catch {
    return { files: [], folders: [] };
  }
}

export const IMPORT_PROMPTED_KEY = "algoviz.importPrompted";
