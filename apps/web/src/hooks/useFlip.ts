import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

/**
 * FLIP (First-Last-Invert-Play) position slide for any container whose
 * descendants carry a `data-flip-id` attribute. Rects are keyed by that
 * string id, not DOM node identity — this still works when an element with
 * a given id unmounts from one parent and a same-id element mounts under a
 * different parent on the same render (e.g. a pointer chip moving to a
 * different array cell's slot).
 */
export function useFlip(containerRef: RefObject<HTMLElement | null>, dep: unknown): void {
  const rectsRef = useRef<Map<string, DOMRect>>(new Map());

  useLayoutEffect(() => {
    const container = containerRef.current;
    const prevRects = rectsRef.current;
    const nextRects = new Map<string, DOMRect>();

    if (container) {
      const nodes = container.querySelectorAll<HTMLElement>("[data-flip-id]");
      nodes.forEach((node) => {
        const id = node.dataset.flipId;
        if (!id) return;
        const rect = node.getBoundingClientRect();
        nextRects.set(id, rect);

        const prev = prevRects.get(id);
        if (!prev) return; // new this step — nothing to slide from

        const dx = prev.left - rect.left;
        const dy = prev.top - rect.top;
        if (dx === 0 && dy === 0) return;

        node.style.transition = "none";
        node.style.transform = `translate(${dx}px, ${dy}px)`;
        // Force layout so the browser commits the "from" position before we
        // clear it — otherwise both style writes collapse into one paint
        // and the transition never plays.
        node.getBoundingClientRect();
        node.style.transition = "";
        node.style.transform = "";
      });
    }

    rectsRef.current = nextRects;
  }, [containerRef, dep]);
}
