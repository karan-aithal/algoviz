import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import "../../styles/ActivityBar.scss";

const TOP_ICONS = [
  { icon: "folder_open", label: "Explorer", view: "explorer" as const },
  { icon: "search", label: "Search", view: "search" as const },
  { icon: "bug_report", label: "Debug" },
  { icon: "extension", label: "Extensions" },
];

/** Avatar for the profile button: the user's picture when they have one, the
 *  account icon otherwise. Falls back to the icon on a broken/403 image URL
 *  too — OAuth avatar hosts expire links. */
function ProfileAvatar() {
  const profile = useAuthStore((s) => s.profile);
  const [broken, setBroken] = useState(false);
  const src = profile?.avatar_url;

  if (!src || broken) {
    return <span className="material-symbols-outlined">account_circle</span>;
  }
  return (
    <img
      className="activity-bar__avatar"
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  );
}

export type ActivityView = "explorer" | "search";

interface ActivityBarProps {
  /** null = sidebar collapsed */
  activeView: ActivityView | null;
  onSelectView(view: ActivityView): void;
  onOpenSettings(): void;
  onOpenProfile(): void;
}

export function ActivityBar({ activeView, onSelectView, onOpenSettings, onOpenProfile }: ActivityBarProps) {
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);

  return (
    <>
      <div className="activity-bar__group">
        {TOP_ICONS.map(({ icon, label, view }) => (
          <button
            key={label}
            title={label}
            onClick={view ? () => onSelectView(view) : undefined}
            className={`activity-bar__btn${view && activeView === view ? " activity-bar__btn--active" : ""}`}
          >
            <span className="material-symbols-outlined">{icon}</span>
          </button>
        ))}
      </div>
      <div className="activity-bar__group">
        <button
          title="Workspaces"
          className="activity-bar__btn"
          onClick={() => navigate("/workspaces")}
        >
          <span className="material-symbols-outlined">grid_view</span>
        </button>
        <button
          title={profile?.display_name || profile?.username || "Profile"}
          className="activity-bar__btn activity-bar__btn--profile"
          onClick={onOpenProfile}
        >
          <ProfileAvatar />
        </button>
        <button title="Settings" className="activity-bar__btn" onClick={onOpenSettings}>
          <span className="material-symbols-outlined">settings</span>
        </button>
      </div>
    </>
  );
}
