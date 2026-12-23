"use client";

// Platform Cluster — the homepage's platform panel: every platform on the
// Tech Stack page as a round chip, poured in and piled up. Scrolling shakes the
// pile, and the cursor or a finger ploughs through it.
//
// The physics, the drawing and the list of platforms are the homepage's own
// (components/workflow-field.tsx), so a change there shows up in both places.
// This file only fits the panel to the Playground: it fills its parent, and
// `grow` scales the chips up with it so the pile still half fills the frame, or
// the whole screen. Full screen has no page to scroll, so there the wheel or a
// swipe shakes the pile directly.

import dynamic from "next/dynamic";
import { useInView } from "@/components/shared";

const Panel = () => <div className="sg-embed-canvas" />;

// Loaded as it comes within reach, as on the homepage: it carries every logo.
const WorkflowField = dynamic(() => import("@/components/workflow-field"), { ssr: false, loading: Panel });

export default function PlatformCluster() {
  const [ref, near] = useInView<HTMLDivElement>({ threshold: 0, rootMargin: "800px 0px" });
  return (
    <div ref={ref} className="pgx-pc" role="img" aria-label="A pile of round platform logos">
      {near ? <WorkflowField grow /> : <Panel />}
    </div>
  );
}
