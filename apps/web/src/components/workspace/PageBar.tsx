import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";

/** Shared top bar for the non-editor routes. */
export function PageBar() {
  const profile = useAuthStore((s) => s.profile);

  return (
    <div className="page__bar">
      <Link className="page__brand" to="/workspaces">AlgoViz</Link>
      <div className="page__bar-spacer" />
      <Link className="btn" to="/workspaces">Workspaces</Link>
      <Link className="btn" to="/profile">
        {profile?.display_name || profile?.username || "Profile"}
      </Link>
    </div>
  );
}
