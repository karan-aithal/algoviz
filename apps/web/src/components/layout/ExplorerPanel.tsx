import { useAlgorithmStore } from "../../store/useAlgorithmStore";
import "../../styles/ExplorerPanel.scss";

export function ExplorerPanel() {
  const available = useAlgorithmStore((s) => s.availableNames);
  const selected = useAlgorithmStore((s) => s.selectedName);
  const setSelected = useAlgorithmStore((s) => s.setSelected);

  const toFileName = (name: string) =>
    `${name.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase()}.cpp`;

  return (
    <div className="explorer-panel">
      <div className="explorer-panel__header">Explorer</div>
      <div className="explorer-panel__tree">
        <div className="explorer-panel__row explorer-panel__row--folder">
          <span className="material-symbols-outlined">expand_more</span>
          <span className="material-symbols-outlined explorer-panel__folder-icon">folder</span>
          <span className="explorer-panel__label explorer-panel__label--bold">ALGOVIZ-WORKSPACE</span>
        </div>
        <div className="explorer-panel__indent">
          <div className="explorer-panel__row explorer-panel__row--folder">
            <span className="material-symbols-outlined">expand_more</span>
            <span className="material-symbols-outlined explorer-panel__folder-icon">folder</span>
            <span className="explorer-panel__label">sorting</span>
          </div>
          <div className="explorer-panel__indent">
            {available.map((name) => {
              const active = name === selected;
              return (
                <div
                  key={name}
                  className={`explorer-panel__row${active ? " explorer-panel__row--active" : ""}`}
                  onClick={() => setSelected(name)}
                >
                  <span className="material-symbols-outlined explorer-panel__file-icon">description</span>
                  <span className="explorer-panel__label">{toFileName(name)}</span>
                </div>
              );
            })}
          </div>
          <div className="explorer-panel__row explorer-panel__row--folder">
            <span className="material-symbols-outlined">chevron_right</span>
            <span className="material-symbols-outlined explorer-panel__folder-icon">folder</span>
            <span className="explorer-panel__label">data_structures</span>
          </div>
        </div>
      </div>
    </div>
  );
}
