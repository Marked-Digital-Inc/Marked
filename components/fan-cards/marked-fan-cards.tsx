"use client";

// The eight Marked cards in a fan. The deck reads as one word ("Marked.") to
// assistive tech; the cards themselves are decoration.
//
//   <MarkedFanCards mode="arc" cardHeight={160} fit="contain" />
//
// Layout comes from fan-layouts.ts. Cards are absolutely placed on the deck's
// centre and offset by their layout transform, so give the deck a size (it
// fills its parent, with a floor of 1.8 × the card height).
//
// Motion: cards deal out from a pile at the centre on mount, and move to the
// new layout on every mode change, 600ms on the brand ease, 40ms apart left to
// right. Parameter changes follow in 240ms with no stagger, so dragging a
// slider stays responsive. With prefers-reduced-motion, or animate={false},
// the final layout shows at once and nothing moves.

import type React from "react";
import { useEffect, useRef, useState } from "react";
import MarkedCard, { CARD_BASE_H, CARD_BASE_W, MARKED_CARDS } from "./marked-card";
import { fanBounds, layoutFan, type CardTransform, type FanMode, type FanParams } from "./fan-layouts";
import styles from "./marked-fan-cards.module.css";

export type { FanMode, FanParams } from "./fan-layouts";

const DURATION_MS = 600;
const STAGGER_MS = 40;

export interface MarkedFanCardsProps {
  /** Default "arc". */
  mode?: FanMode;
  /** Card height in px; the width follows from 250 / 312. Default 312. */
  cardHeight?: number;
  /** Per-mode parameters, merged over the mode's defaults. */
  params?: Partial<FanParams>;
  /** "contain" scales the whole fan down to fit the deck. Default "none". */
  fit?: "none" | "contain";
  /** Deal out on mount and animate between modes. Default true. */
  animate?: boolean;
  /** Switch off the readability guard. Default false. */
  allowOverlap?: boolean;
  /** Lift a card on hover. Default true. */
  hover?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function MarkedFanCards({
  mode = "arc",
  cardHeight = CARD_BASE_H,
  params,
  fit = "none",
  animate = true,
  allowOverlap = false,
  hover = true,
  className,
  style,
}: MarkedFanCardsProps) {
  const n = MARKED_CARDS.length;
  const card = { w: (cardHeight * CARD_BASE_W) / CARD_BASE_H, h: cardHeight };
  const { cards } = layoutFan(mode, n, card, params, { allowOverlap });

  // The deal: render the pile first, then two frames later (once the pile has
  // been painted) the layout, so the cards transition out of it.
  const [dealt, setDealt] = useState(!animate);
  useEffect(() => {
    if (dealt) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setDealt(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [dealt]);

  // Stagger during the deal and for one pass after each mode change.
  const [staggering, setStaggering] = useState(animate);
  const [moves, setMoves] = useState(0);
  const [prevMode, setPrevMode] = useState(mode);
  if (mode !== prevMode) {
    setPrevMode(mode);
    setStaggering(true);
    setMoves((m) => m + 1);
  }
  useEffect(() => {
    if (!staggering) return;
    const t = setTimeout(() => setStaggering(false), DURATION_MS + STAGGER_MS * (n - 1) + 100);
    return () => clearTimeout(t);
  }, [staggering, moves, n]);

  // fit="contain": measure the deck and scale the fan (about the deck's
  // centre, where the layout's origin sits) until its rotated bounds fit.
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (fit !== "contain" || !el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox((b) => (b && b.w === width && b.h === height ? b : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  let scale = 1;
  if (fit === "contain" && box) {
    const b = fanBounds(cards, card);
    const margin = 0.04 * card.h; // room for the drop shadow
    const halfW = Math.max(-b.minX, b.maxX) + margin;
    const halfH = Math.max(-b.minY, b.maxY) + margin;
    scale = Math.min(1, box.w / (2 * halfW), box.h > 0 ? box.h / (2 * halfH) : Infinity);
  }

  const pile = (i: number): CardTransform => ({ x: 0, y: 0, rotate: 0, z: i });

  return (
    <div
      ref={ref}
      className={`${styles.deck}${className ? ` ${className}` : ""}`}
      role="img"
      aria-label="Marked."
      data-fit={fit}
      data-measured={fit !== "contain" || box ? "" : undefined}
      data-motion={animate && staggering ? "stagger" : undefined}
      data-animate={animate ? undefined : "false"}
      data-hover={hover ? "" : undefined}
      style={{ "--card-w": `${card.w}px`, "--card-h": `${card.h}px`, "--fit": scale, ...style } as React.CSSProperties}
    >
      <div className={styles.stage}>
        {MARKED_CARDS.map((glyph, i) => {
          const t = dealt ? cards[i] : pile(i);
          return (
            <MarkedCard
              key={glyph}
              glyph={glyph}
              height={cardHeight}
              aria-hidden
              className={styles.card}
              style={
                {
                  "--x": `${t.x}px`,
                  "--y": `${t.y}px`,
                  "--r": `${t.rotate}deg`,
                  "--i": i,
                  zIndex: t.z,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
    </div>
  );
}
