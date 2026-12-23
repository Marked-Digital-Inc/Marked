"use client";

// Spinning earth for the hero — continent outlines + a graticule rendered to
// canvas with an orthographic projection, in the brand green. Rotation is
// driven by scroll: scrolling advances the projection's longitude so the
// globe turns.
//
// It's decoration behind the headline, so it waits its turn: the renderer
// (d3-geo plus ~55KB of coastline) is fetched once the browser is idle, and
// the canvas fades in when the first frame is drawn. The CSS halo is there
// from the first paint.

import React from "react";
import { useScrollSync } from "@/components/shared";

// Safari has no requestIdleCallback; a short timeout stands in for it.
function whenIdle(fn: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(fn, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 200);
  return () => clearTimeout(id);
}

export default function ScrollGlobe() {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const syncRef = useScrollSync();

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    let alive = true;
    let ro: ResizeObserver | undefined;
    let io: IntersectionObserver | undefined;

    const cancelIdle = whenIdle(async () => {
      const { createGlobe } = await import("@/components/globe-renderer");
      if (!alive) return;
      const { draw, resize } = createGlobe(wrap, canvas, ctx);
      // The observer's initial callback does the first draw.
      ro = new ResizeObserver(() => {
        resize();
        canvas.classList.add("is-drawn");
      });
      ro.observe(wrap);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Already inside Lenis's frame — draw straight through rather than
      // deferring to a rAF of our own. Only while the globe is on screen:
      // redrawing it for the rest of the page is wasted scroll time.
      let wasVisible = true;
      io = new IntersectionObserver((entries) => {
        const visible = entries[entries.length - 1].isIntersecting;
        syncRef.current = visible ? draw : null;
        // Scrolled back into view: catch up on the rotation it missed.
        if (visible && !wasVisible) draw();
        wasVisible = visible;
      });
      io.observe(wrap);
    });

    return () => {
      alive = false;
      cancelIdle();
      ro?.disconnect();
      io?.disconnect();
      syncRef.current = null;
    };
  }, [syncRef]);

  return (
    <div className="mk-globe" aria-hidden="true" ref={wrapRef}>
      <div className="mk-globe-halo" />
      <canvas className="mk-globe-canvas" ref={canvasRef} />
    </div>
  );
}
