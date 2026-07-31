import "../../styles/pages.scss";

/** Shown instead of the app when VITE_SUPABASE_* are missing. Without this the
 *  page is simply blank and the reason is only visible in the console. */
export function SetupNotice() {
  return (
    <div className="route-message" style={{ padding: 24 }}>
      <div className="auth__card" style={{ width: "min(520px, 100%)", alignItems: "stretch" }}>
        <div className="auth__brand">AlgoViz</div>
        <div className="auth__tagline">Supabase not configured</div>

        <div className="form-error">
          Missing <code>VITE_SUPABASE_URL</code> and/or <code>VITE_SUPABASE_ANON_KEY</code>.
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, lineHeight: 1.7 }}>
          <span>1. Create a project at supabase.com.</span>
          <span>2. Run <code>supabase/migrations/0001_init.sql</code> in its SQL editor.</span>
          <span>3. Copy <code>apps/web/.env.example</code> to <code>apps/web/.env.local</code> and fill in Project&nbsp;URL + anon key from Settings → API.</span>
          <span>4. Restart <code>pnpm dev</code> — Vite only reads env files at startup.</span>
        </div>
      </div>
    </div>
  );
}
