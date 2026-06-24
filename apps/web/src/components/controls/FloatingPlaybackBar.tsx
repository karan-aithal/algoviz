import type { ReactNode } from "react";
import "../../styles/FloatingPlaybackBar.scss";

export function FloatingPlaybackBar({ children }: { children: ReactNode }) {
  return <div className="floating-playback-bar">{children}</div>;
}
