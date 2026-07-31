import { useState } from "react";
import { IMPORT_PROMPTED_KEY, readLocalFiles } from "../../lib/workspace";
import { useFileStore } from "../../store/useFileStore";
import { Modal } from "../common/Modal";

/** One-time offer to pull files created while signed out into this workspace.
 *  Shown at most once per browser, whichever way the user answers. */
export function ImportLocalPrompt() {
  // Read once at mount — localStorage is synchronous, so no effect needed.
  const [local, setLocal] = useState<ReturnType<typeof readLocalFiles> | null>(() => {
    if (localStorage.getItem(IMPORT_PROMPTED_KEY)) return null;
    const found = readLocalFiles();
    return found.files.length > 0 ? found : null;
  });

  const dismiss = () => {
    localStorage.setItem(IMPORT_PROMPTED_KEY, "1");
    setLocal(null);
  };

  const importFiles = () => {
    if (!local) return;
    const s = useFileStore.getState();
    // Append rather than replace — the workspace may already have files, and
    // local ids are time-based so collisions with cloud ids are implausible.
    const existing = new Set(s.files.map((f) => f.id));
    const folderIds = new Set(s.folders.map((f) => f.id));
    s.replaceAll(
      [...s.files.filter((f) => !f.isBuiltIn), ...local.files.filter((f) => !existing.has(f.id))],
      [...s.folders, ...local.folders.filter((f) => !folderIds.has(f.id))],
      s.activeFileId
    );
    dismiss();
  };

  if (!local) return null;

  return (
    <Modal
      title="Import local files"
      onClose={dismiss}
      actions={
        <>
          <button className="btn" onClick={dismiss}>Not now</button>
          <button className="btn btn--primary" onClick={importFiles}>Import</button>
        </>
      }
    >
      <span>
        You have {local.files.length} file{local.files.length === 1 ? "" : "s"} saved in this
        browser from before you signed in. Copy them into this workspace?
      </span>
    </Modal>
  );
}
