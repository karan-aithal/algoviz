import { Modal } from "./Modal";
import { useUiStore } from "../../store/useUiStore";
import "../../styles/pages.scss"; // .field / .modal

interface SettingsModalProps {
  onClose(): void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const fontSize = useUiStore((s) => s.fontSize);
  const wordWrap = useUiStore((s) => s.wordWrap);
  const minimapEnabled = useUiStore((s) => s.minimapEnabled);
  const set = useUiStore((s) => s.set);

  return (
    <Modal title="Settings" onClose={onClose}>
      <div className="field">
        <label className="field__label" htmlFor="settings-font-size">Font size</label>
        <input
          id="settings-font-size"
          className="field__input"
          type="number"
          min={10}
          max={24}
          value={fontSize}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            if (!isNaN(n)) set("fontSize", Math.min(24, Math.max(10, n)));
          }}
        />
      </div>

      <label className="field">
        <span className="field__label">
          <input
            type="checkbox"
            checked={wordWrap === "on"}
            onChange={(e) => set("wordWrap", e.target.checked ? "on" : "off")}
          />{" "}
          Word wrap
        </span>
      </label>

      <label className="field">
        <span className="field__label">
          <input
            type="checkbox"
            checked={minimapEnabled}
            onChange={(e) => set("minimapEnabled", e.target.checked)}
          />{" "}
          Minimap
        </span>
      </label>
    </Modal>
  );
}
