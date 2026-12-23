"use client";

import React from "react";
import { STACK_TOOLS } from "@/lib/md";
import { iconPath } from "@/lib/icons";
import { localLogoUrl } from "@/lib/local-logos";
import { hexToRgba } from "@/lib/color";

/* ------------------------------------ EMBEDDED WORKFLOW (platform physics field)
   A canvas "ball pit": every platform from the Tech Stack page (STACK_TOOLS)
   becomes a chip, so the visual stays in sync with the stack data.

   The chips pour in once the panel is in view and pile up on its floor. From
   then on they feel the page move. While a scroll or a swipe carries the panel
   along, a wave of lift rolls across the pile; when the panel's speed changes,
   the chips are thrown the way loose things in a moving box are. Gravity brings
   them back down once the page stops. The cursor, or a finger drawn sideways
   across the panel, ploughs through them.

   Used on the homepage (Architecture) and in the Playground
   (components/playground/platform-cluster.tsx). */

type Chip = {
  mono: string;
  color: string;
  logo: Path2D | null;
  img: HTMLImageElement | null; // custom /logos/<slug>.svg once it loads
  stamp: HTMLCanvasElement; // the finished chip, drawn once and copied each frame
  x: number;
  y: number;
  vx: number;
  vy: number;
  ox: number; // where this step started
  oy: number;
  ux: number; // speed going into this step's contacts
  uy: number;
  inside: boolean; // past the top edge, so the ceiling holds it from here on
  heft: number; // its share of a throw, so the pile breaks up instead of hopping as one block
  lean: number; // which way, and how far, a throw sends it sideways
};

// Distances in px, times in seconds, so every screen refresh rate plays alike.
const GRAVITY = 1900;
const STEP = 1 / 240; // fixed physics step
const PASSES = 3; // contact passes per step
const BOUNCE = 0.3; // speed kept after a hit
const REST = 60; // hits slower than this don't bounce, so the pile can settle
const GRIP = 0.06; // sliding speed lost per step while touching
const AIR = 0.4; // drag
const TOP_SPEED = 1500; // also keeps fast chips from passing through each other
const THROW = 1; // how strongly the panel's change of speed is felt
const LIFT = 215; // upward push while the panel moves, times the root of its speed
const SWELL = 0.013; // how far the wave in that push travels per px scrolled
const VEER = 0.3; // how much of both goes sideways
const BALL = 52; // the cursor's radius: it moves through the pile as a solid ball
const FALL_IN = 720; // speed limit until a chip is inside, so the shower doesn't slam down
const SPACING = 12; // height between one chip and the next in the shower
const EDGE = 3; // gap between the chips and the panel's edge
const CORNER = 24; // the panel's inner corner radius (.sg-embed-canvas)

// `grow`: on a panel too big for the chips to half fill at their largest, draw the
// whole scene larger. Without it they stop at the homepage's size.
export default function WorkflowField({ grow = false }: { grow?: boolean }) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fontFamily =
      getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";

    // The scene's size and the chips' radius. One unit is a CSS px, or more than
    // that when the scene has grown to fill a bigger panel.
    let W = 0;
    let H = 0;
    let r = 0;
    let px = 1; // canvas pixels per unit
    let wide = 0; // the panel as last measured
    let tall = 0;
    const chips: Chip[] = [];
    const mouse = { x: 0, y: 0, on: false };
    // Trails the cursor slightly, and swells and shrinks as it comes and goes,
    // so chips are nudged aside rather than hit.
    const ball = { x: 0, y: 0, r: 0 };

    const measure = () => {
      // Layout size, not getBoundingClientRect: the panel is still skewed by
      // its entrance when this first runs, which would put the floor too low.
      wide = Math.max(1, wrap.clientWidth);
      tall = Math.max(1, wrap.clientHeight);
      // Sized so the settled pile fills about half the panel, which leaves the
      // other half to be thrown into.
      const half = Math.sqrt((wide * tall) / (STACK_TOOLS.length * 7.6));
      r = Math.max(14, Math.min(27, half));
      // Growing the scene rather than the chips keeps every distance and speed
      // above in proportion, so the pile moves the same at any size.
      const unit = grow ? Math.max(1, half / r) : 1;
      W = wide / unit;
      H = tall / unit;
      px = unit * Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * px);
      canvas.height = Math.round(H * px);
    };

    // Draws a chip once, at full resolution, for draw() to copy.
    const stamp = (c: Chip) => {
      const size = Math.ceil((2 * r + 4) * px);
      c.stamp.width = size;
      c.stamp.height = size;
      const g = c.stamp.getContext("2d");
      if (!g) return;
      g.translate(size / 2, size / 2);
      g.scale(px, px);
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fillStyle = "#141614"; // opaque base so overlaps stay readable
      g.fill();
      g.fillStyle = hexToRgba(c.color, 0.2);
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = hexToRgba(c.color, 0.55);
      g.stroke();
      if (c.img) {
        // Custom logo image, drawn to fit inside the chip.
        const sz = r * 1.5;
        g.drawImage(c.img, -sz / 2, -sz / 2, sz, sz);
      } else if (c.logo) {
        // Simple Icons glyphs use a 24×24 viewBox: center and scale to fit.
        const s = (r * 1.15) / 24;
        g.scale(s, s);
        g.translate(-12, -12);
        g.fillStyle = c.color;
        g.fill(c.logo);
      } else {
        const fs = c.mono.length >= 3 ? r * 0.6 : c.mono.length === 2 ? r * 0.78 : r;
        g.font = `800 ${fs}px ${fontFamily}`;
        g.fillStyle = c.color;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(c.mono, 0, 1);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const c of chips) {
        // Whole device pixels, so the logos stay sharp.
        const half = c.stamp.width / 2;
        ctx.drawImage(c.stamp, Math.round(c.x * px - half), Math.round(c.y * px - half));
      }
    };

    const build = () => {
      // Shuffled, so the pile isn't layered by category.
      const order = STACK_TOOLS.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const min = EDGE + r;
      STACK_TOOLS.forEach((t, i) => {
        const p = iconPath(t.icon);
        const chip: Chip = {
          mono: t.mono,
          color: t.color,
          logo: p ? new Path2D(p) : null,
          img: null,
          stamp: document.createElement("canvas"),
          // Out of sight above the panel, one behind the other. Golden-ratio
          // spacing keeps each chip well clear of the ones just ahead of it,
          // and a little chance keeps that from showing as a pattern.
          x: min + ((order[i] * 0.618034) % 1) * Math.max(1, W - 2 * min) + (Math.random() - 0.5) * r,
          y: -r - 2 - (order[i] + Math.random()) * SPACING,
          vx: (Math.random() - 0.5) * 60,
          vy: 260 + Math.random() * 80,
          ox: 0,
          oy: 0,
          ux: 0,
          uy: 0,
          inside: false,
          heft: 0.6 + Math.random() * 0.8,
          lean: Math.random() * 2 - 1,
        };
        stamp(chip);
        // A custom /logos/<slug>.svg, if present, wins over the vector glyph.
        const localUrl = localLogoUrl(t.localLogo);
        if (localUrl) {
          const im = new Image();
          im.onload = () => {
            chip.img = im;
            stamp(chip);
            draw();
          };
          im.src = localUrl;
        }
        chips.push(chip);
      });
    };

    // Keeps a chip inside the panel, rounded corners included.
    const hold = (c: Chip) => {
      const min = EDGE + r;
      if (c.y >= min) c.inside = true;
      c.x = Math.min(Math.max(c.x, min), W - min);
      c.y = Math.min(c.inside ? Math.max(c.y, min) : c.y, H - min);
      const room = CORNER - min;
      if (room <= 0) return; // chips too big to reach into a corner's curve
      const cx = c.x < CORNER ? CORNER : c.x > W - CORNER ? W - CORNER : c.x;
      const cy = c.y > H - CORNER ? H - CORNER : c.inside && c.y < CORNER ? CORNER : c.y;
      if (cx === c.x || cy === c.y) return;
      const dx = c.x - cx;
      const dy = c.y - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= room) return;
      c.x = cx + (dx / d) * room;
      c.y = cy + (dy / d) * room;
    };

    const air = Math.exp(-AIR * STEP);

    // One physics step. `kick` is the panel's change of speed to pass on, `speed`
    // how fast it's moving, and `phase` how far along the wave has rolled.
    const advance = (kick: number, speed: number, phase: number) => {
      const n = chips.length;
      // The root evens it out: a slow scroll still stirs the pile, and a hard
      // flick doesn't pin it to the ceiling.
      const push = LIFT * Math.sqrt(speed) * STEP;
      for (const c of chips) {
        // Chips near the top of the pile feel the most, so they come loose from
        // the ones below instead of the pile rising as one block. The push rolls
        // across as a wave, and above the pile it fades out towards the ceiling.
        const u = Math.max(0, c.y / H);
        const loose = c.heft * (1.35 - 0.85 * Math.max(u, 0.5));
        const wave = 0.5 + 0.5 * Math.sin((c.x / W) * 5 + phase);
        const lift = c.inside ? push * loose * wave * Math.min(1, u / 0.5) : 0;
        c.vy += GRAVITY * STEP - kick * THROW * loose - lift;
        c.vx += (kick * THROW + lift) * VEER * c.lean;
        c.vx *= air;
        c.vy *= air;
        const sp = Math.sqrt(c.vx * c.vx + c.vy * c.vy);
        const cap = c.inside ? TOP_SPEED : FALL_IN;
        if (sp > cap) {
          c.vx *= cap / sp;
          c.vy *= cap / sp;
        }
        c.ux = c.vx;
        c.uy = c.vy;
        c.ox = c.x;
        c.oy = c.y;
        c.x += c.vx * STEP;
        c.y += c.vy * STEP;
      }

      const follow = !mouse.on ? 0 : ball.r > 0 ? 0.12 : 1;
      const bx = (mouse.x - ball.x) * follow;
      const by = (mouse.y - ball.y) * follow;
      ball.x += bx;
      ball.y += by;
      ball.r = Math.max(0, Math.min(BALL, ball.r + (mouse.on ? 1 : -1) * BALL * STEP * 6));

      // Move overlapping chips apart, then clear of the cursor and back inside
      // the walls.
      const D = 2 * r;
      for (let pass = 0; pass < PASSES; pass++) {
        for (let i = 0; i < n; i++) {
          const a = chips[i];
          for (let j = i + 1; j < n; j++) {
            const b = chips[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d2 = dx * dx + dy * dy;
            if (d2 >= D * D) continue;
            const d = Math.sqrt(d2);
            const nx = d > 0.001 ? dx / d : 1;
            const ny = d > 0.001 ? dy / d : 0;
            const gap = (D - d) / 2;
            a.x -= nx * gap;
            a.y -= ny * gap;
            b.x += nx * gap;
            b.y += ny * gap;
          }
        }
        for (const c of chips) {
          if (ball.r > 0) {
            const dx = c.x - ball.x;
            const dy = c.y - ball.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            const min = ball.r + r;
            if (d < min && d > 0.001) {
              c.x = ball.x + (dx / d) * min;
              c.y = ball.y + (dy / d) * min;
            }
          }
          hold(c);
        }
      }

      // Speed follows from the distance actually covered. Each contact then
      // sets how fast the pair parts: a bounce after a real hit, whatever speed
      // it already had in flight, and none at all at rest, so the pile goes still.
      for (const c of chips) {
        c.vx = (c.x - c.ox) / STEP;
        c.vy = (c.y - c.oy) / STEP;
      }
      const T = D + 0.3;
      for (let i = 0; i < n; i++) {
        const a = chips[i];
        for (let j = i + 1; j < n; j++) {
          const b = chips[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 >= T * T || d2 < 0.000001) continue;
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const un = (b.ux - a.ux) * nx + (b.uy - a.uy) * ny;
          const rx = b.vx - a.vx;
          const ry = b.vy - a.vy;
          const calm = a.ux * a.ux + a.uy * a.uy + b.ux * b.ux + b.uy * b.uy < REST * REST;
          const want = un < -REST ? -BOUNCE * un : un > 0 && !calm ? un : 0;
          const p = (want - (rx * nx + ry * ny)) / 2;
          const s = ((ry * nx - rx * ny) * GRIP) / 2;
          a.vx -= p * nx + s * ny;
          a.vy -= p * ny - s * nx;
          b.vx += p * nx + s * ny;
          b.vy += p * ny - s * nx;
        }
      }
      const lo = EDGE + r + 0.3;
      for (const c of chips) {
        if (ball.r > 0) {
          const dx = c.x - ball.x;
          const dy = c.y - ball.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < ball.r + r + 0.3 && d > 0.001) {
            // Against the cursor a chip moves off no faster than the cursor
            // does, or than it already was, so the pile rests around it.
            const nx = dx / d;
            const ny = dy / d;
            const vn = c.vx * nx + c.vy * ny;
            const own = c.ux * nx + c.uy * ny;
            const most = Math.max(0, (bx * nx + by * ny) / STEP, own > REST ? own : 0);
            const p = vn - Math.max(0, Math.min(vn, most));
            c.vx = (c.vx - p * nx) * (1 - GRIP);
            c.vy = (c.vy - p * ny) * (1 - GRIP);
          }
        }
        if (c.y > H - lo && c.uy > 0) {
          c.vy = c.uy > REST ? -BOUNCE * c.uy : Math.min(c.vy, 0);
          c.vx *= 1 - GRIP;
        } else if (c.inside && c.y < lo && c.uy < 0) {
          c.vy = c.uy < -REST ? -BOUNCE * c.uy : Math.max(c.vy, 0);
        }
        if (c.x < lo && c.ux < 0) c.vx = c.ux < -REST ? -BOUNCE * c.ux : Math.max(c.vx, 0);
        else if (c.x > W - lo && c.ux > 0) c.vx = c.ux > REST ? -BOUNCE * c.ux : Math.min(c.vx, 0);
      }
    };

    // Reduced motion: work out the settled pile and draw it once.
    const settle = () => {
      const min = EDGE + r;
      chips.forEach((c, i) => {
        c.inside = true;
        c.vx = 0;
        c.vy = 0;
        c.y = min + (i / chips.length) * (H - 2 * min);
      });
      for (let k = 0; k < 700; k++) advance(0, 0, 0);
      draw();
    };

    measure();
    build();

    // Where there's no page to scroll (the Playground's full-screen view), the
    // wheel and swipes count as the panel moving: how far, and where that's
    // heading. The first eases towards the second like the site's own scrolling.
    let carried = 0;
    let carryTo = 0;

    let raf = 0;
    let last = 0; // time of the previous frame; 0 when starting or resuming
    let lastTop = 0; // where the panel was on screen then
    let ease = 0; // the panel's speed, smoothed once
    let pace = 0; // and twice
    let owed = 0; // change of speed not passed on yet
    let bank = 0; // time not simulated yet
    let phase = 0; // how far the wave in the push has rolled
    let seen: number[] = []; // where the chips were at the last check for stillness
    let sinceSeen = 0;
    let still = false;
    let visible = false;
    let poured = false;

    const loop = (now: number) => {
      raf = 0;
      const gap = last ? (now - last) / 1000 : 0;
      carried += (carryTo - carried) * (1 - Math.exp(-gap / 0.16));
      const top = wrap.getBoundingClientRect().top + carried;
      if (gap > 0) {
        const dt = Math.min(gap, 0.05); // after a hitch, carry on rather than catch up
        // A jump link moves the page in one go; that isn't a throw.
        const moved = Math.abs(top - lastTop) > window.innerHeight * 0.6 ? 0 : top - lastTop;
        // Smoothed twice, because phones report a swipe in uneven chunks.
        const k = 1 - Math.exp(-gap / 0.035);
        const before = pace;
        ease += (moved / gap - ease) * k;
        pace += (ease - pace) * k;
        owed += pace - before;
        phase -= pace * dt * SWELL;
        bank += dt;
        const steps = Math.floor(bank / STEP);
        bank -= steps * STEP;
        for (let i = 0; i < steps; i++) advance(owed / steps, Math.abs(pace), phase);
        if (steps) {
          owed = 0;
          draw();
        }
        // Every third of a second: has anything moved since the last check?
        sinceSeen += dt;
        if (sinceSeen > 0.33) {
          sinceSeen = 0;
          still =
            Math.abs(pace) < 4 &&
            chips.every((c, i) => Math.abs(c.x - seen[2 * i]) < 0.3 && Math.abs(c.y - seen[2 * i + 1]) < 0.3);
          seen = chips.flatMap((c) => [c.x, c.y]);
        }
      }
      last = now;
      lastTop = top;
      // Once everything has settled, stop until the page or the pointer moves.
      if (!still) raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      if (reduce || !poured || !visible || document.hidden) return;
      still = false;
      if (raf) return;
      last = 0;
      sinceSeen = 0;
      seen = [];
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ease = pace = owed = bank = 0;
    };

    if (reduce) settle();

    // Only animate while the field is on screen, and hold the pour until enough
    // of it shows to watch.
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        visible = e.isIntersecting;
        if (!visible) return stop();
        if (e.intersectionRatio >= 0.45 || e.intersectionRect.height >= window.innerHeight * 0.6) poured = true;
        wake();
      },
      { threshold: [0, 0.15, 0.3, 0.45, 0.6] }
    );
    io.observe(wrap);

    const onVis = () => (document.hidden ? stop() : wake());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", wake, { passive: true });

    const ro = new ResizeObserver(() => {
      if (wrap.clientWidth === wide && wrap.clientHeight === tall) return;
      const w = W;
      const h = H;
      measure();
      for (const c of chips) {
        c.x *= W / w;
        c.y *= H / h;
        stamp(c);
      }
      if (reduce) settle();
      else {
        draw();
        wake();
      }
    });
    ro.observe(wrap);

    // The stamps are drawn once, so redo the lettered ones if the web font
    // wasn't ready for them.
    let gone = false;
    document.fonts?.load(`800 16px ${fontFamily}`).then(() => {
      if (gone) return;
      chips.forEach(stamp);
      draw();
    }, () => {});

    const pageScrolls = () => {
      const page = document.documentElement;
      return page.scrollHeight > page.clientHeight + 1;
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || pageScrolls()) return;
      carryTo -= e.deltaY;
      wake();
    };

    let fingerY = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        if (mouse.on && !pageScrolls()) carryTo += e.clientY - fingerY;
        fingerY = e.clientY;
      }
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * W;
      mouse.y = ((e.clientY - rect.top) / rect.height) * H;
      mouse.on = true;
      wake();
    };
    const onLeave = () => {
      mouse.on = false;
      wake();
    };
    // A finger only counts while it's down; the browser takes over (and sends
    // pointercancel) as soon as a swipe turns into a scroll.
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onLeave();
    };
    canvas.addEventListener("wheel", onWheel, { passive: true });
    canvas.addEventListener("pointerdown", onMove);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onLeave);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      gone = true;
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", wake);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onLeave);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [grow]);

  return (
    <div ref={wrapRef} className="sg-embed-canvas">
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
