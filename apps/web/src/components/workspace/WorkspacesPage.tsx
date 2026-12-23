import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useAuthStore } from "../../store/useAuthStore";
import { Modal } from "../common/Modal";
import { PageBar } from "./PageBar";
import "../../styles/pages.scss";

interface WorkspaceListRow {
  id: string;
  name: string;
  is_public: boolean;
  updated_at: string;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function WorkspacesPage() {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const navigate = useNavigate();

  const [rows, setRows] = useState<WorkspaceListRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<WorkspaceListRow | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleting, setDeleting] = useState<WorkspaceListRow | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    // Row security also returns other people's public rows, so filter by owner.
    const { data, error } = await supabase
      .from("workspaces")
      .select("id, name, is_public, updated_at")
      .eq("owner_id", userId)
      .order("updated_at", { ascending: false });
    if (error) setError(error.message);
    else setRows((data ?? []) as WorkspaceListRow[]);
  }, [userId]);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);
  const shown = userId ? rows : [];

  const create = async () => {
    if (!userId) return;
    const { data, error } = await supabase
      .from("workspaces")
      .insert({ owner_id: userId, name: "Untitled workspace" })
      .select("id")
      .single();
    if (error) { setError(error.message); return; }
    navigate(`/w/${(data as { id: string }).id}`);
  };

  const commitRename = async () => {
    if (!renaming || !renameValue.trim()) { setRenaming(null); return; }
    await supabase.from("workspaces").update({ name: renameValue.trim() }).eq("id", renaming.id);
    setRenaming(null);
    void load();
  };

  const commitDelete = async () => {
    if (!deleting) return;
    await supabase.from("workspaces").delete().eq("id", deleting.id);
    setDeleting(null);
    void load();
  };

  return (
    <div className="page">
      <PageBar />

      <div className="page__body">
        <div className="page__inner">
          <div className="workspaces__head">
            <div>
              <div className="page__title">Workspaces</div>
              <div className="page__subtitle" style={{ marginBottom: 0 }}>
                Your saved files, layout and notes.
              </div>
            </div>
            <button className="btn btn--primary" onClick={() => void create()}>
              New workspace
            </button>
          </div>

          {error && <div className="form-error">{error}</div>}

          {shown === null && <div className="workspaces__empty">Loading…</div>}

          {shown?.length === 0 && (
            <div className="workspaces__empty">
              No workspaces yet. Create one to start saving your work.
            </div>
          )}

          {shown && shown.length > 0 && (
            <div className="workspaces__grid">
              {shown.map((w) => (
                <div className="ws-card" key={w.id}>
                  <Link className="ws-card__name" to={`/w/${w.id}`}>{w.name}</Link>
                  <div className="ws-card__meta">
                    <span>{relativeTime(w.updated_at)}</span>
                    <span className={`ws-card__badge${w.is_public ? " ws-card__badge--public" : ""}`}>
                      {w.is_public ? "public" : "private"}
                    </span>
                  </div>
                  <div className="ws-card__actions">
                    <button
                      className="ws-card__action"
                      onClick={() => { setRenaming(w); setRenameValue(w.name); }}
                    >
                      Rename
                    </button>
                    <button
                      className="ws-card__action"
                      onClick={() => void navigator.clipboard.writeText(`${window.location.origin}/w/${w.id}`)}
                      title={w.is_public ? "Copy public link" : "Link only works once the workspace is public"}
                    >
                      Copy link
                    </button>
                    <button
                      className="ws-card__action ws-card__action--danger"
                      onClick={() => setDeleting(w)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {renaming && (
        <Modal
          title="Rename workspace"
          onClose={() => setRenaming(null)}
          actions={
            <>
              <button className="btn" onClick={() => setRenaming(null)}>Cancel</button>
              <button className="btn btn--primary" onClick={() => void commitRename()}>Rename</button>
            </>
          }
        >
          <label className="field">
            <span className="field__label">Name</span>
            <input
              className="field__input"
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void commitRename(); }}
            />
          </label>
        </Modal>
      )}

      {deleting && (
        <Modal
          title="Delete workspace"
          onClose={() => setDeleting(null)}
          actions={
            <>
              <button className="btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="btn btn--danger" onClick={() => void commitDelete()}>Delete</button>
            </>
          }
        >
          <span>
            Permanently delete <strong>{deleting.name}</strong> and everything saved in it?
            This cannot be undone.
          </span>
        </Modal>
      )}
    </div>
  );
}
