// One of the eight Marked brand cards: the logo badge, the letters of
// "Marked", or the green period. Drawn in HTML/CSS and inline SVG, so it stays
// sharp at any size.
//
// Pass a height and everything else derives from the base card (250 × 312):
// the width, radius, shadow, glyph size, glyph nudges and logo size all scale
// with it (see marked-card.module.css). No hooks, so it renders on the server.

import type React from "react";
import styles from "./marked-card.module.css";

export type CardGlyph = "logo" | "M" | "a" | "r" | "k" | "e" | "d" | ".";

/** Left to right, as the wordmark reads: "Marked." with the badge first. */
export const MARKED_CARDS: CardGlyph[] = ["logo", "M", "a", "r", "k", "e", "d", "."];

export const CARD_BASE_W = 250;
export const CARD_BASE_H = 312;

/** Centre each glyph on its ink rather than its advance width. Base-size px. */
const NUDGE: Record<Exclude<CardGlyph, "logo">, [number, number]> = {
  M: [0, -7],
  a: [2, -7],
  r: [-4.5, -7],
  k: [-4.5, -7],
  e: [0, -7],
  d: [2, -7],
  ".": [0, -7],
};

/** The Marked badge, exactly as the brand Logo Kit draws it. Do not alter the
 *  geometry, colours or stroke widths. */
export function MarkedLogoBadge({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" role="img" aria-label="Marked logo">
      <rect x="1.4" y="1.4" width="29.2" height="29.2" rx="7.4" stroke="rgba(255,255,255,0.34)" strokeWidth="1.5" />
      <path d="M7.6 22.6V10.2l8.4 8.2 8.4-8.2v12.4" stroke="#1FA85F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="25" r="1.8" fill="#1FA85F" />
    </svg>
  );
}

export default function MarkedCard({
  glyph,
  height = CARD_BASE_H,
  className,
  style,
  ...rest
}: {
  glyph: CardGlyph;
  /** Card height in px; the width follows from 250 / 312. Default 312. */
  height?: number;
  className?: string;
  style?: React.CSSProperties;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "children">) {
  const vars = { "--s": height / CARD_BASE_H } as React.CSSProperties;

  if (glyph === "logo") {
    return (
      <div {...rest} className={`${styles.card}${className ? ` ${className}` : ""}`} style={{ ...vars, ...style }}>
        <MarkedLogoBadge className={styles.logo} />
      </div>
    );
  }

  const [nx, ny] = NUDGE[glyph];
  return (
    <div {...rest} className={`${styles.card}${className ? ` ${className}` : ""}`} style={{ ...vars, ...style }}>
      <span
        className={`${styles.glyph}${glyph === "." ? ` ${styles.period}` : ""}`}
        style={{ "--nx": `${nx}px`, "--ny": `${ny}px` } as React.CSSProperties}
      >
        {glyph}
      </span>
    </div>
  );
}
