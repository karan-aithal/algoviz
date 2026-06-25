import { useState, type ReactNode } from "react";
import "../../styles/BottomDock.scss";

const TABS = ["Timeline", "Variables", "Statistics", "Errors", "Console", "Call Stack"] as const;
type Tab = (typeof TABS)[number];

interface BottomDockProps {
  timeline: ReactNode;
  variables: ReactNode;
  statistics: ReactNode;
  liveStats: ReactNode;
  errors?: ReactNode;
  errorCount?: number;
  console?: ReactNode;
  callStack?: ReactNode;
}

export function BottomDock({ timeline, variables, statistics, liveStats, errors, errorCount = 0, console, callStack }: BottomDockProps) {
  const [active, setActive] = useState<Tab>("Timeline");

  return (
    <div className="bottom-dock">
      <div className="bottom-dock__tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`bottom-dock__tab${active === tab ? " bottom-dock__tab--active" : ""}${tab === "Errors" && errorCount > 0 ? " bottom-dock__tab--errors" : ""}`}
            onClick={() => setActive(tab)}
          >
            {tab}
            {tab === "Errors" && errorCount > 0 && (
              <span className="bottom-dock__error-badge">{errorCount}</span>
            )}
          </button>
        ))}
      </div>
      <div className="bottom-dock__content">
        <div className="bottom-dock__main">
          {active === "Timeline"   && timeline}
          {active === "Variables"  && variables}
          {active === "Statistics" && statistics}
          {active === "Errors"     && (errors ?? <div className="bottom-dock__empty">No problems detected</div>)}
          {active === "Console"    && (console ?? <div className="bottom-dock__empty">No console output</div>)}
          {active === "Call Stack" && (callStack ?? <div className="bottom-dock__empty">No active call stack</div>)}
        </div>
        {active === "Timeline" && <div className="bottom-dock__side">{liveStats}</div>}
      </div>
    </div>
  );
}
