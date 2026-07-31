import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";

/** Public/private switch plus copy-link, shown to the owner on /w/:id. */
export function ShareToggle() {
  const id = useWorkspaceStore((s) => s.id);
  const isPublic = useWorkspaceStore((s) => s.isPublic);
  const [copied, setCopied] = useState(false);

  const toggle = async () => {
    if (!id) return;
    const next = !isPublic;
    const { error } = await supabase.from("workspaces").update({ is_public: next }).eq("id", id);
    if (!error) useWorkspaceStore.setState({ isPublic: next });
  };

  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/w/${id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="share-toggle">
      <button
        className={`share-toggle__btn${isPublic ? " share-toggle__btn--public" : ""}`}
        onClick={() => void toggle()}
        title={isPublic ? "Anyone with the link can view this" : "Only you can see this"}
      >
        {isPublic ? "Public" : "Private"}
      </button>
      {isPublic && (
        <button className="share-toggle__btn" onClick={() => void copy()}>
          {copied ? "Copied" : "Copy link"}
        </button>
      )}
    </div>
  );
}
