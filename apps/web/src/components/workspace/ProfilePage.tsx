import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { PageBar } from "./PageBar";
import "../../styles/pages.scss";

interface ProfilePageProps {
  /** Render as a translucent overlay on top of the workspace (from the
   *  activity bar) instead of a full opaque route page. */
  overlay?: boolean;
  onClose?(): void;
}

export function ProfilePage({ overlay = false, onClose }: ProfilePageProps) {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();

  // The profile row arrives a tick after the session, so the fields fall back
  // to it until the user actually edits one — no seeding effect needed.
  const [edits, setEdits] = useState<Partial<Record<"username" | "displayName" | "avatarUrl", string>>>({});
  const username = edits.username ?? profile?.username ?? "";
  const displayName = edits.displayName ?? profile?.display_name ?? "";
  const avatarUrl = edits.avatarUrl ?? profile?.avatar_url ?? "";
  const setUsername = (v: string) => setEdits((e) => ({ ...e, username: v }));
  const setDisplayName = (v: string) => setEdits((e) => ({ ...e, displayName: v }));
  const setAvatarUrl = (v: string) => setEdits((e) => ({ ...e, avatarUrl: v }));

  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNote(null);
    setBusy(true);
    try {
      await updateProfile({
        username: username.trim(),
        display_name: displayName.trim() || null,
        avatar_url: avatarUrl.trim() || null,
      });
      setNote("Profile saved.");
    } catch (err) {
      // The unique constraint on username is the common failure here.
      setError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setBusy(false);
    }
  };

  // Prefer real history so "back" returns to the workspace you came from.
  // Landing here directly (fresh tab, bookmark) has nothing to pop, so fall
  // back to the workspace list rather than leaving the app.
  const goBack = () => {
    if (overlay) { onClose?.(); return; }
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate("/workspaces");
  };

  useEffect(() => {
    if (!overlay) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlay, onClose]);

  const providers = user?.app_metadata?.providers ?? (user?.app_metadata?.provider ? [user.app_metadata.provider] : []);
  const initial = (displayName || username || user?.email || "?").charAt(0).toUpperCase();

  const content = (
    <div className={`page${overlay ? " page--profile-overlay" : " page--profile"}`}>
      {!overlay && <PageBar />}
      <div className="page__body">
        <div className="page__inner">
          <div className="page__title-row">
            <button
              className="page__back"
              onClick={goBack}
              title={overlay ? "Close" : "Back"}
              aria-label={overlay ? "Close" : "Back"}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="page__title">Profile</span>
          </div>
          <div className="page__subtitle">How you appear on shared workspaces.</div>

          <form className="profile__card" onSubmit={save}>
            <div className="profile__identity">
              {avatarUrl
                ? <img className="profile__avatar" src={avatarUrl} alt="" />
                : <div className="profile__avatar">{initial}</div>}
              <div>
                <div className="profile__email">{user?.email}</div>
                <div className="profile__providers">
                  {(providers as string[]).map((p) => (
                    <span className="profile__provider" key={p}>{p}</span>
                  ))}
                </div>
              </div>
            </div>

            <label className="field">
              <span className="field__label">Username</span>
              <input
                className="field__input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                pattern="[a-zA-Z0-9_-]{2,32}"
                title="2–32 characters: letters, numbers, underscore or hyphen"
              />
              <span className="field__hint">Unique. Letters, numbers, _ and - only.</span>
            </label>

            <label className="field">
              <span className="field__label">Display name</span>
              <input
                className="field__input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Optional"
              />
            </label>

            <label className="field">
              <span className="field__label">Avatar URL</span>
              <input
                className="field__input"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://…"
              />
            </label>

            {error && <div className="form-error">{error}</div>}
            {note && <div className="form-note">{note}</div>}

            <div className="profile__actions">
              <button
                className="btn btn--danger"
                type="button"
                onClick={() => void signOut().then(() => navigate("/login", { replace: true }))}
              >
                Sign out
              </button>
              <button className="btn btn--primary" type="submit" disabled={busy || !profile}>
                {busy ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  if (!overlay) return content;

  return createPortal(
    <div className="page-overlay__backdrop" onPointerDown={onClose}>
      <div onPointerDown={(e) => e.stopPropagation()}>{content}</div>
    </div>,
    document.body
  );
}
