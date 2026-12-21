import type { ReactNode } from "react";
import { useAuthStore } from "../../store/useAuthStore";
import "../../styles/pages.scss";

/** Gate for routes that need a session. Renders nothing until the initial
 *  getSession() resolves, so a signed-in reload never flashes /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const loading = useAuthStore((s) => s.loading);
  const session = useAuthStore((s) => s.session);

  if (loading) return <div className="route-message">Loading…</div>;
  // ponytail: TEMP DISABLED — auth gate bypassed on request. Restore before ship,
  // with `Navigate` and `useLocation` from react-router-dom and
  // `const location = useLocation();`:
  // if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  void session;
  return <>{children}</>;
}
