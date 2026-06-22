import type { ReactNode } from "react";

interface Props {
  top: ReactNode;
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  bottom: ReactNode;
}

export function AppLayout({ top, left, center, right, bottom }: Props) {
  return (
    <div className="app-layout">
      <div className="app-layout__top">{top}</div>
      <div className="app-layout__body">
        <div className="app-layout__left">{left}</div>
        <div className="app-layout__center">{center}</div>
        <div className="app-layout__right">{right}</div>
      </div>
      <div className="app-layout__bottom">{bottom}</div>
    </div>
  );
}