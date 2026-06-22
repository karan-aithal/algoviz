import { useMemo } from "react";
import { SceneBuilder } from "@algoviz/scene/builders/SceneBuilder";
import { RoughRenderer } from "@algoviz/renderer/rough/RoughRenderer";
import { usePlaybackStore } from "../../store/usePlaybackStore";

const sceneBuilder = new SceneBuilder();
const renderer = new RoughRenderer();

export function SceneRendererHost() {
  const { steps, currentIndex } = usePlaybackStore();
  const step = steps[currentIndex];

  const svgMarkup = useMemo(() => {
    if (!step) return "";
    const isFinalStep = currentIndex === steps.length - 1;
    const scene = sceneBuilder.build(step, isFinalStep);
    return renderer.render(scene);
  }, [step, currentIndex, steps.length]);

  return <div className="scene-renderer-host" dangerouslySetInnerHTML={{ __html: svgMarkup }} />;
}