import { useFileStore } from "../../store/useFileStore";
import "../../styles/toolbar_selectors.scss";

export function TopBarSelectors() {
  const files      = useFileStore((s) => s.files);
  const activeId   = useFileStore((s) => s.activeFileId);
  const openFile   = useFileStore((s) => s.openFile);

  return (
    <div className="topbar-selectors">
      <span className="material-symbols-outlined topbar-selectors__icon">description</span>
      <select value={activeId ?? ""} onChange={(e) => openFile(e.target.value)}>
        {files.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
      <div className="topbar-selectors__divider" />
      <span className="material-symbols-outlined topbar-selectors__icon topbar-selectors__icon--tertiary">
        data_array
      </span>
      <select defaultValue="Array">
        <option>Array</option>
        <option>String</option>
        <option>Linked List</option>
      </select>
    </div>
  );
}
