import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import "../../styles/pages.scss";

/** OAuth landing route. `detectSessionInUrl` on the Supabase client already
 *  consumes the code and fires onAuthStateChange, so this only has to wait. */
export function AuthCallback() {
  const loading = useAuthStore((s) => s.loading);
  const session = useAuthStore((s) => s.session);

  if (loading) return <div className="route-message">Signing you in…</div>;
  return <Navigate to={session ? "/workspaces" : "/login"} replace />;
}
