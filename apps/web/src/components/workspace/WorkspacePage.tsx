import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { App } from "../../App";
import { useWorkspaceSync } from "../../hooks/useWorkspaceSync";
import { supabase } from "../../lib/supabase";
import { serializeWorkspace } from "../../lib/workspace";
import { useAuthStore } from "../../store/useAuthStore";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { ImportLocalPrompt } from "./ImportLocalPrompt";
import { ShareToggle } from "./ShareToggle";
import "../../styles/pages.scss";

/** /w/:id — the editor, wrapped in load/save plumbing and an ownership banner. */
export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const { saveNow } = useWorkspaceSync(id);
  const navigate = useNavigate();

  const userId = useAuthStore((s) => s.user?.id ?? null);
  const name = useWorkspaceStore((s) => s.name);
  const isOwner = useWorkspaceStore((s) => s.isOwner);
  const status = useWorkspaceStore((s) => s.status);
  const loadError = useWorkspaceStore((s) => s.loadError);
  const [forking, setForking] = useState(false);

  const fork = async () => {
    if (!userId || !id) return;
    setForking(true);
    // Fork the state on screen, not the stored row — what the visitor sees is
    // what they expect to get.
    const { data, error } = await supabase
      .from("workspaces")
      .insert({
        owner_id: userId,
        name: `${name} (fork)`,
        data: serializeWorkspace(),
        forked_from: id,
      })
      .select("id")
      .single();
    setForking(false);
    if (!error && data) navigate(`/w/${(data as { id: string }).id}`);
  };

  if (loadError) {
    return (
      <div className="route-message">
        <span>{loadError}</span>
        <Link className="btn" to="/workspaces">Back to workspaces</Link>
      </div>
    );
  }

  if (status === "loading") return <div className="route-message">Loading workspace…</div>;

  const banner = (
    <div className="ws-banner">
      <Link className="page__brand" to="/workspaces" style={{ fontSize: 11 }}>← Workspaces</Link>
      <span>{name}</span>
      {!isOwner && <span>· read-only</span>}
      <div className="ws-banner__spacer" />

      {isOwner ? (
        <>
          <ShareToggle />
          <button className="btn" onClick={() => void saveNow()}>Save</button>
        </>
      ) : userId ? (
        <button className="btn btn--primary" onClick={() => void fork()} disabled={forking}>
          {forking ? "Forking…" : "Fork to my workspaces"}
        </button>
      ) : (
        <Link className="btn btn--primary" to="/login">Sign in to fork</Link>
      )}
    </div>
  );

  return (
    <>
      <App banner={banner} />
      {isOwner && <ImportLocalPrompt />}
    </>
  );
}
