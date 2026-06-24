import "../../styles/ActivityBar.scss";

const TOP_ICONS = [
  { icon: "folder_open", label: "Explorer", active: true },
  { icon: "search", label: "Search" },
  { icon: "bug_report", label: "Debug" },
  { icon: "extension", label: "Extensions" },
];

const BOTTOM_ICONS = [
  { icon: "account_circle", label: "Profile" },
  { icon: "settings", label: "Settings" },
];

export function ActivityBar() {
  return (
    <>
      <div className="activity-bar__group">
        {TOP_ICONS.map(({ icon, label, active }) => (
          <button
            key={label}
            title={label}
            className={`activity-bar__btn${active ? " activity-bar__btn--active" : ""}`}
          >
            <span className="material-symbols-outlined">{icon}</span>
          </button>
        ))}
      </div>
      <div className="activity-bar__group">
        {BOTTOM_ICONS.map(({ icon, label }) => (
          <button key={label} title={label} className="activity-bar__btn">
            <span className="material-symbols-outlined">{icon}</span>
          </button>
        ))}
      </div>
    </>
  );
}
