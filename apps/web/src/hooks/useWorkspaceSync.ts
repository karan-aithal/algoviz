import { useCallback, useEffect, useRef } from "react";
import { supabase } from "../lib/supabase";
import { applyWorkspace, serializeWorkspace, type WorkspaceRow } from "../lib/workspace";
import { useAuthStore } from "../store/useAuthStore";
import { useFileStore } from "../store/useFileStore";
import { useUiStore } from "../store/useUiStore";
import { useWorkspaceStore } from "../store/useWorkspaceStore";

const AUTOSAVE_MS = 1500;

/**
 * Loads workspace `id` into the live stores, then mirrors every subsequent
 * change back to Supabase on a debounce. Read-only visitors (public workspace
 * they don't own) load but never write.
 *
 * ponytail: whole-blob last-write-wins upsert. Two tabs editing the same
 * workspace will clobber each other — move to per-file rows with optimistic
 * concurrency only if that turns into a real complaint.
 */
export function useWorkspaceSync(id: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const authLoading = useAuthStore((s) => s.loading);

  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Suppresses the store subscriptions while we're hydrating from the server,
  // otherwise the load itself would immediately mark the workspace dirty.
  const hydrating = useRef(true);

  const push = useCallback(async () => {
    const { id: wsId, isOwner } = useWorkspaceStore.getState();
    if (!wsId || !isOwner) return;
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    dirty.current = false;
    useWorkspaceStore.setState({ status: "saving" });
    const { error } = await supabase
      .from("workspaces")
      .update({ data: serializeWorkspace() })
      .eq("id", wsId);
    useWorkspaceStore.setState({ status: error ? "error" : "saved" });
  }, []);

  // ── Load ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!id || authLoading) return;
    let cancelled = false;
    hydrating.current = true;
    useWorkspaceStore.setState({ status: "loading", loadError: null });

    void (async () => {
      const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (cancelled) return;

      const row = data as WorkspaceRow | null;
      if (error || !row) {
        useWorkspaceStore.setState({
          ...useWorkspaceStore.getState(),
          id: null,
          status: "error",
          loadError: "This workspace does not exist, or it is private.",
        });
        return;
      }

      applyWorkspace(row.data);
      useWorkspaceStore.setState({
        id: row.id,
        name: row.name,
        ownerId: row.owner_id,
        isPublic: row.is_public,
        isOwner: row.owner_id === userId,
        status: "saved",
        loadError: null,
      });
      // Let the hydrating writes settle before arming the change listeners.
      queueMicrotask(() => { hydrating.current = false; });
    })();

    return () => {
      cancelled = true;
      hydrating.current = true;
    };
  }, [id, userId, authLoading]);

  // ── Autosave ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const onChange = () => {
      if (hydrating.current) return;
      if (!useWorkspaceStore.getState().isOwner) return;
      dirty.current = true;
      useWorkspaceStore.setState({ status: "idle" });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void push(), AUTOSAVE_MS);
    };

    const unsubFiles = useFileStore.subscribe(onChange);
    const unsubUi = useUiStore.subscribe(onChange);
    return () => {
      unsubFiles();
      unsubUi();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [push]);

  // Best-effort flush on tab close. `keepalive` lets the request outlive the
  // page; a rejected promise here is unobservable by design.
  useEffect(() => {
    const onUnload = () => {
      if (!dirty.current) return;
      const { id: wsId, isOwner } = useWorkspaceStore.getState();
      const { session } = useAuthStore.getState();
      if (!wsId || !isOwner || !session) return;
      void fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/workspaces?id=eq.${wsId}`, {
        method: "PATCH",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ data: serializeWorkspace() }),
      });
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, []);

  return { saveNow: push };
}
