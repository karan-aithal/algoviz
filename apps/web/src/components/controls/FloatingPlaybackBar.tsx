import type { ReactNode } from "react";
import "./FloatingPlaybackBar.scss";

export function FloatingPlaybackBar({ children }: { children: ReactNode }) {
  return <div className="floating-playback-bar">{children}</div>;
}
