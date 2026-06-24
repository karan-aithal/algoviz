import { useState, type ReactNode } from "react";
import "../../styles/BottomDock.scss";

const TABS = ["Timeline", "Variables", "Statistics", "Console", "Call Stack"] as const;
type Tab = (typeof TABS)[number];

interface BottomDockProps {
  timeline: ReactNode;
  variables: ReactNode;
  statistics: ReactNode;
  liveStats: ReactNode; // the always-visible right-side stat cards next to Timeline
  console?: ReactNode;
  callStack?: ReactNode;
}

export function BottomDock({ timeline, variables, statistics, liveStats, console, callStack }: BottomDockProps) {
  const [active, setActive] = useState<Tab>("Timeline");

  return (
    <div className="bottom-dock">
      <div className="bottom-dock__tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`bottom-dock__tab${active === tab ? " bottom-dock__tab--active" : ""}`}
            onClick={() => setActive(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="bottom-dock__content">
        <div className="bottom-dock__main">
          {active === "Timeline" && timeline}
          {active === "Variables" && variables}
          {active === "Statistics" && statistics}
          {active === "Console" && (console ?? <div className="bottom-dock__empty">No console output</div>)}
          {active === "Call Stack" && (callStack ?? <div className="bottom-dock__empty">No active call stack</div>)}
        </div>
        {active === "Timeline" && <div className="bottom-dock__side">{liveStats}</div>}
      </div>
    </div>
  );
}
