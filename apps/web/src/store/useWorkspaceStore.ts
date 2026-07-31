import { create } from "zustand";

export type SaveStatus = "idle" | "loading" | "saving" | "saved" | "error";

interface WorkspaceStoreState {
  id: string | null;
  name: string;
  ownerId: string | null;
  isPublic: boolean;
  isOwner: boolean;
  status: SaveStatus;
  /** Populated when the row could not be loaded (missing, or private and not ours). */
  loadError: string | null;

  reset(): void;
}

const EMPTY = {
  id: null,
  name: "",
  ownerId: null,
  isPublic: false,
  isOwner: false,
  status: "idle" as SaveStatus,
  loadError: null,
};

export const useWorkspaceStore = create<WorkspaceStoreState>()((set) => ({
  ...EMPTY,
  reset: () => set(EMPTY),
}));
