"use client";

// Shared hooks + visual bits for the Marked Digital pages.
// Ported from the Claude Design handoff (shared.jsx), minus the
// design-tool preview/env workarounds.

import React from "react";
import { useLenis } from "lenis/react";

/* ------------------------------------------------------------- HOOKS */

export function useInView<T extends HTMLElement = HTMLSpanElement>(opts?: {
  threshold?: number;
  rootMargin?: string;
}) {
  const ref = React.useRef<T | null>(null);
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setSeen(true);
            io.disconnect();
          }
        });
      },
      { threshold: opts?.threshold ?? 0.25, rootMargin: opts?.rootMargin ?? "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, seen] as const;
}

// Drives a per-frame scroll effect from Lenis's rAF instead of the native
// `scroll` event.
//
// Lenis owns the document scroll position and writes it inside its own loop.
// A native `scroll` listener that defers its work with requestAnimationFrame
// therefore lands that work on the frame *after* the one Lenis just painted,
// so pinned and stacked elements trail the page by ~16ms — which reads as the
// scroll not being smooth, however well it is eased. Lenis calls subscribers
// synchronously before paint, so the effect and the position commit together.
//
// Assign the callback to `.current`. Nothing is called on mount or on resize:
// those aren't scrolls, so run the effect directly for them.
export function useScrollSync() {
  const ref = React.useRef<(() => void) | null>(null);
  const lenis = useLenis(() => ref.current?.());

  // No provider mounted (the hook is used outside the root layout): fall back
  // to the native event. Modern browsers already fire it at most once per
  // frame before paint, so it needs no rAF of its own.
  React.useEffect(() => {
    if (lenis) return;
    const onScroll = () => ref.current?.();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lenis]);

  return ref;
}

export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(strength = 0.28) {
  const ref = React.useRef<T | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    };
    const leave = () => {
      el.style.transform = "translate(0,0)";
    };
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, [strength]);
  return ref;
}

export function useCountTo(value: number, duration = 650) {
  const [n, setN] = React.useState(value);
  const cur = React.useRef(value);
  React.useEffect(() => {
    const from = cur.current,
      to = value,
      start = performance.now();
    let raf: number;
    const step = (t: number) => {
      const p = Math.min((t - start) / duration, 1);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (to - from) * e;
      cur.current = v;
      setN(v);
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        cur.current = to;
        setN(to);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return n;
}

export function money(v: number) {
  if (v >= 1e9) return "$" + (v / 1e9).toFixed(2) + "B";
  if (v >= 1e6) return "$" + (v / 1e6).toFixed(2) + "M";
  if (v >= 1e3) return "$" + Math.round(v / 1e3) + "K";
  return "$" + Math.round(v);
}

export function useRotate(len: number, ms = 2400) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    if (len <= 1) return;
    const id = setInterval(() => setI((v) => (v + 1) % len), ms);
    return () => clearInterval(id);
  }, [len, ms]);
  return i;
}

/* -------------------------------------------------------- COMPONENTS */

// Fades its children in whenever they change (reliable transition, no keyframes).
export function Swap({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  const r = React.useRef<HTMLSpanElement | null>(null);
  const first = React.useRef(true);
  React.useEffect(() => {
    const el = r.current;
    if (!el) return;
    const show = () => {
      if (r.current) {
        r.current.style.opacity = "1";
        r.current.style.transform = "none";
      }
    };
    if (first.current) {
      first.current = false;
      show();
      return;
    }
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    const id = requestAnimationFrame(() => requestAnimationFrame(show));
    const t = setTimeout(show, 240);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(t);
    };
  }, [children]);
  return (
    <span ref={r} style={{ display: "inline-block", transition: "opacity .35s ease, transform .35s ease", ...style }}>
      {children}
    </span>
  );
}

function fmt(v: number, decimals?: number) {
  return decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString();
}

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1500,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
}) {
  const [ref, seen] = useInView({ threshold: 0.4 });
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    if (!seen) return;
    let raf: number;
    let start: number | undefined;
    let last = -Infinity;
    let shown = fmt(0, decimals);
    const step = (t: number) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      // ~30fps is indistinguishable for a counting number, and several of
      // these run at once while the page is scrolling — skipping alternate
      // frames halves the main-thread work that was stuttering mobile scroll.
      if (p < 1 && t - last < 33) {
        raf = requestAnimationFrame(step);
        return;
      }
      last = t;
      const eased = 1 - Math.pow(1 - p, 3);
      const next = value * eased;
      // Only commit renders that change the visible string — near the end of
      // the ease, many frames round to the same number.
      const s = fmt(next, decimals);
      if (s !== shown) {
        shown = s;
        setN(next);
      }
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const fb = setTimeout(() => setN(value), duration + 900);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fb);
    };
  }, [seen, value, duration, decimals]);
  return (
    // Tabular figures keep every digit the same width, so the layout doesn't
    // reflow (and the number doesn't wobble) on each tick.
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
      {prefix}
      {fmt(n, decimals)}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------ VISUAL BITS */

export function MarkLogo({ size = 26, color = "currentColor", accent }: { size?: number; color?: string; accent?: string }) {
  // A confident "M" / target mark — concentric strokes through a slash.
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.34 }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="1.2" y="1.2" width="29.6" height="29.6" rx="7" stroke={color} strokeWidth="1.6" opacity="0.28" />
        <path d="M8 22V10l8 8 8-8v12" stroke={accent || color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16" cy="24.5" r="1.7" fill={accent || color} />
      </svg>
    </span>
  );
}

export const Icon = {
  globe: "M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2c2.5 2.7 4 6.3 4 10s-1.5 7.3-4 10c-2.5-2.7-4-6.3-4-10s1.5-7.3 4-10z",
  spark: "M12 2l2.2 6.3L20.5 10 14.2 12 12 18.3 9.8 12 3.5 10l6.3-1.7L12 2z",
  chart: "M4 20V4M4 20h16M8 16l4-5 3 3 5-7",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14",
  search: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

export function ArrowIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={Icon.arrow} />
    </svg>
  );
}
