import { useRef, useState } from "react";
import { useFileStore } from "../../store/useFileStore";
import "../../styles/ExplorerPanel.scss";

export function ExplorerPanel() {
  const files        = useFileStore((s) => s.files);
  const activeFileId = useFileStore((s) => s.activeFileId);
  const openFile     = useFileStore((s) => s.openFile);
  const createFile   = useFileStore((s) => s.createFile);
  const deleteFile   = useFileStore((s) => s.deleteFile);
  const renameFile   = useFileStore((s) => s.renameFile);

  const uploadRef = useRef<HTMLInputElement>(null);
  const [renamingId, setRenamingId]   = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [creatingNew, setCreatingNew] = useState(false);
  const [newFileName, setNewFileName] = useState("");

  const builtIn = files.filter((f) => f.isBuiltIn);
  const userFiles = files.filter((f) => !f.isBuiltIn);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      createFile(file.name, content);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const startRename = (id: string, currentName: string) => {
    setRenamingId(id);
    setRenameValue(currentName);
  };

  const commitRename = () => {
    if (renamingId && renameValue.trim()) {
      renameFile(renamingId, renameValue.trim());
    }
    setRenamingId(null);
  };

  const startCreate = () => {
    setCreatingNew(true);
    setNewFileName("untitled.cpp");
  };

  const commitCreate = () => {
    if (newFileName.trim()) createFile(newFileName.trim());
    setCreatingNew(false);
    setNewFileName("");
  };

  // ── Render a single file row ───────────────────────────────────────────────

  const FileRow = ({ id, name, isBuiltIn }: { id: string; name: string; isBuiltIn: boolean }) => {
    const active = id === activeFileId;
    if (renamingId === id) {
      return (
        <div className={`explorer-panel__row${active ? " explorer-panel__row--active" : ""}`}>
          <span className="material-symbols-outlined explorer-panel__file-icon">description</span>
          <input
            className="explorer-panel__rename-input"
            value={renameValue}
            autoFocus
            onFocus={(e) => e.target.select()}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") setRenamingId(null);
            }}
          />
        </div>
      );
    }

    return (
      <div
        className={`explorer-panel__row${active ? " explorer-panel__row--active" : ""}`}
        onClick={() => openFile(id)}
      >
        <span className="material-symbols-outlined explorer-panel__file-icon">description</span>
        <span className="explorer-panel__label" title={name}>{name}</span>
        <div className="explorer-panel__row-actions" onClick={(e) => e.stopPropagation()}>
          {!isBuiltIn && (
            <span
              className="explorer-panel__row-btn"
              title="Rename"
              onClick={() => startRename(id, name)}
            >
              <span className="material-symbols-outlined">edit</span>
            </span>
          )}
          {!isBuiltIn && (
            <span
              className="explorer-panel__row-btn"
              title="Delete"
              onClick={() => {
                if (window.confirm(`Delete "${name}"?`)) deleteFile(id);
              }}
            >
              <span className="material-symbols-outlined">close</span>
            </span>
          )}
        </div>
      </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="explorer-panel">
      {/* Header */}
      <div className="explorer-panel__header">
        Explorer
        <div className="explorer-panel__header-actions">
          <span className="explorer-panel__icon-btn" title="New File" onClick={startCreate}>
            <span className="material-symbols-outlined">note_add</span>
          </span>
          <span className="explorer-panel__icon-btn" title="Upload C++ file" onClick={() => uploadRef.current?.click()}>
            <span className="material-symbols-outlined">upload_file</span>
          </span>
        </div>
        <input ref={uploadRef} type="file" accept=".cpp,.c,.h,.txt" style={{ display: "none" }} onChange={handleUpload} />
      </div>

      <div className="explorer-panel__tree">
        {/* Workspace root */}
        <div className="explorer-panel__row explorer-panel__row--folder">
          <span className="material-symbols-outlined">expand_more</span>
          <span className="material-symbols-outlined explorer-panel__folder-icon">folder</span>
          <span className="explorer-panel__label explorer-panel__label--bold">ALGOVIZ-WORKSPACE</span>
        </div>

        <div className="explorer-panel__indent">
          {/* Built-in algorithms */}
          <div className="explorer-panel__row explorer-panel__row--folder">
            <span className="material-symbols-outlined">expand_more</span>
            <span className="material-symbols-outlined explorer-panel__folder-icon">folder</span>
            <span className="explorer-panel__label">built-in</span>
          </div>
          <div className="explorer-panel__indent">
            {builtIn.map((f) => (
              <FileRow key={f.id} id={f.id} name={f.name} isBuiltIn={f.isBuiltIn} />
            ))}
          </div>

          {/* User files */}
          {(userFiles.length > 0 || creatingNew) && (
            <>
              <div className="explorer-panel__row explorer-panel__row--folder">
                <span className="material-symbols-outlined">expand_more</span>
                <span className="material-symbols-outlined explorer-panel__folder-icon">folder_open</span>
                <span className="explorer-panel__label">my-files</span>
              </div>
              <div className="explorer-panel__indent">
                {/* Inline new-file input */}
                {creatingNew && (
                  <div className="explorer-panel__row">
                    <span className="material-symbols-outlined explorer-panel__file-icon">description</span>
                    <input
                      className="explorer-panel__rename-input"
                      value={newFileName}
                      autoFocus
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setNewFileName(e.target.value)}
                      onBlur={commitCreate}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitCreate();
                        if (e.key === "Escape") { setCreatingNew(false); setNewFileName(""); }
                      }}
                    />
                  </div>
                )}
                {userFiles.map((f) => (
                  <FileRow key={f.id} id={f.id} name={f.name} isBuiltIn={f.isBuiltIn} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Upload drag-drop area */}
        <button className="explorer-panel__upload-btn" onClick={() => uploadRef.current?.click()}>
          <span className="material-symbols-outlined">upload</span>
          Upload .cpp file
        </button>
      </div>
    </div>
  );
}
