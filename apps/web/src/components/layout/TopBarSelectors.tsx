import { useAlgorithmStore } from "../../store/useAlgorithmStore";
import "../../styles/toolbar_selectors.scss";

export function TopBarSelectors() {
  const available = useAlgorithmStore((s) => s.availableNames);
  const selected = useAlgorithmStore((s) => s.selectedName);
  const setSelected = useAlgorithmStore((s) => s.setSelected);

  return (
    <div className="topbar-selectors">
      <span className="material-symbols-outlined topbar-selectors__icon">sort</span>
      <select value={selected ?? ""} onChange={(e) => setSelected(e.target.value)}>
        {available.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <div className="topbar-selectors__divider" />
      <span className="material-symbols-outlined topbar-selectors__icon topbar-selectors__icon--tertiary">
        data_array
      </span>
      <select defaultValue="Array">
        <option>Array</option>
        <option>Linked List</option>
      </select>
    </div>
  );
}
