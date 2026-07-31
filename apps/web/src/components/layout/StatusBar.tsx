import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import "../../styles/StatusBar.scss";
import "../../styles/pages.scss"; // .ws-status

const SAVE_LABEL = {
  idle: "Unsaved changes",
  loading: "Loading…",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
} as const;

export function StatusBar() {
  const workspaceId = useWorkspaceStore((s) => s.id);
  const isOwner = useWorkspaceStore((s) => s.isOwner);
  const status = useWorkspaceStore((s) => s.status);

  return (
    <>
      <div className="status-bar__left">
        <span>AlgoViz v1.0.4 - Ready</span>
      </div>
      <div className="status-bar__right">
        {workspaceId && isOwner && (
          <span className={`ws-status ws-status--${status}`}>{SAVE_LABEL[status]}</span>
        )}
        <span className="material-symbols-outlined">check_circle</span>
        <span>C++</span>
        <span className="material-symbols-outlined">memory</span>
        <span>Mem: 12MB</span>
      </div>
    </>
  );
}
