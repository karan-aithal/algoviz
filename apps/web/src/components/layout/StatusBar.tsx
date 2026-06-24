import "../../styles/StatusBar.scss";

export function StatusBar() {
  return (
    <>
      <div className="status-bar__left">
        <span>AlgoViz v1.0.4 - Ready</span>
      </div>
      <div className="status-bar__right">
        <span className="material-symbols-outlined">check_circle</span>
        <span>C++</span>
        <span className="material-symbols-outlined">memory</span>
        <span>Mem: 12MB</span>
      </div>
    </>
  );
}
