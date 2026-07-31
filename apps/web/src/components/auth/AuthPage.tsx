import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import "../../styles/pages.scss";

const GITHUB_PATH =
  "M12 .5C5.73.5.75 5.48.75 11.75c0 4.98 3.23 9.2 7.7 10.7.57.1.78-.24.78-.55v-2c-3.13.68-3.8-1.5-3.8-1.5-.5-1.3-1.24-1.65-1.24-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.94.1-.73.4-1.22.72-1.5-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.1-2.98 0 0 .95-.3 3.1 1.15a10.7 10.7 0 015.65 0c2.15-1.45 3.1-1.15 3.1-1.15.6 1.55.22 2.7.1 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.63 5.28-5.14 5.56.4.35.77 1.03.77 2.08v3.09c0 .3.2.66.79.55a11.26 11.26 0 007.69-10.7C23.25 5.48 18.27.5 12 .5z";

/** Login / signup. Both live on one card; the route decides the starting tab so
 *  /login and /signup are still distinct, linkable URLs. */
export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const session = useAuthStore((s) => s.session);
  const loading = useAuthStore((s) => s.loading);
  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);
  const signInWithOAuth = useAuthStore((s) => s.signInWithOAuth);
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading) return <div className="route-message">Loading…</div>;
  if (session) {
    const to = (location.state as { from?: string } | null)?.from ?? "/workspaces";
    return <Navigate to={to} replace />;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNote(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        await signUp(email, password);
        // With email confirmation on there is no session yet; say so rather
        // than leaving the user on a form that looks like it did nothing.
        setNote("Account created. Check your inbox if confirmation is required.");
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const oauth = async (provider: "github" | "google") => {
    setError(null);
    try {
      await signInWithOAuth(provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__brand">AlgoViz</div>
        <div className="auth__tagline">Visualize your algorithms</div>

        <div className="auth__tabs">
          <Link
            to="/login"
            className={`auth__tab${mode === "login" ? " auth__tab--active" : ""}`}
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className={`auth__tab${mode === "signup" ? " auth__tab--active" : ""}`}
          >
            Sign up
          </Link>
        </div>

        <form className="auth__form" onSubmit={submit}>
          <label className="field">
            <span className="field__label">Email</span>
            <input
              className="field__input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <input
              className="field__input"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            {mode === "signup" && <span className="field__hint">At least 6 characters.</span>}
          </label>

          {error && <div className="form-error">{error}</div>}
          {note && <div className="form-note">{note}</div>}

          <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
            {busy ? "Working…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="auth__divider">or</div>

        <div className="auth__oauth">
          <button className="btn btn--block" onClick={() => void oauth("github")} type="button">
            <svg className="auth__oauth-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d={GITHUB_PATH} />
            </svg>
            Continue with GitHub
          </button>
          <button className="btn btn--block" onClick={() => void oauth("google")} type="button">
            <svg className="auth__oauth-icon" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.16a5.27 5.27 0 01-2.29 3.46v2.88h3.7C21.72 18.8 23 15.8 23 12.27z" />
              <path fill="#34A853" d="M12 23.5c3.1 0 5.7-1.03 7.6-2.79l-3.71-2.88c-1.03.69-2.35 1.1-3.89 1.1-2.99 0-5.52-2.02-6.42-4.73H1.75v2.97A11.5 11.5 0 0012 23.5z" />
              <path fill="#FBBC05" d="M5.58 14.2a6.9 6.9 0 010-4.4V6.83H1.75a11.5 11.5 0 000 10.34l3.83-2.97z" />
              <path fill="#EA4335" d="M12 5.07c1.69 0 3.2.58 4.39 1.72l3.29-3.29C17.7 1.6 15.1.5 12 .5A11.5 11.5 0 001.75 6.83L5.58 9.8c.9-2.71 3.43-4.73 6.42-4.73z" />
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
}
