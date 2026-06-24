import "../../styles/topbar_actions.scss";

export function TopBarActions() {
  return (
    <div className="topbar-actions">
      <button className="topbar-actions__icon-btn" title="Search">
        <span className="material-symbols-outlined">search</span>
      </button>
      <button className="topbar-actions__icon-btn" title="Theme">
        <span className="material-symbols-outlined">contrast</span>
      </button>
      <button className="topbar-actions__btn topbar-actions__btn--primary">
        <span className="material-symbols-outlined">play_arrow</span> Build
      </button>
      <button className="topbar-actions__btn">
        <span className="material-symbols-outlined">bug_report</span> Debug
      </button>
    </div>
  );
}