// /lab/fan-cards — the Marked fan cards lab. Kept out of the main nav, the
// sitemap and search results.
//
// Step 2 of the build (see the fan cards spec): each of the six layouts drawn
// statically from layoutFan with its default parameters, plus the eight cards
// at base size for reference. Motion and the controls come in later steps.

import type React from "react";
import type { Metadata } from "next";
import MarkedCard, { CARD_BASE_H, CARD_BASE_W, MARKED_CARDS } from "@/components/fan-cards/marked-card";
import { FAN_MODES, MODES, fanBounds, layoutFan, paramMeta, type FanMode, type FanParams } from "@/components/fan-cards/fan-layouts";

export const metadata: Metadata = {
  title: "Fan cards lab",
  robots: { index: false, follow: false },
};

const INK = "#8E948C";
const PAD = 28;

/** One mode drawn statically: a box the size of the deck's bounds, with each
 *  card absolutely placed by its centre. */
function StaticFan({ mode, height, params, bg = "#F3F5F2" }: { mode: FanMode; height: number; params?: Partial<FanParams>; bg?: string }) {
  const card = { w: (height * CARD_BASE_W) / CARD_BASE_H, h: height };
  const { cards, params: used, adjusted } = layoutFan(mode, MARKED_CARDS.length, card, params);
  const b = fanBounds(cards, card);
  return (
    <figure style={{ margin: 0 }}>
      <div style={{ overflowX: "auto", borderRadius: 16, background: bg, border: "1px solid rgba(255,255,255,0.085)" }}>
        <div style={{ position: "relative", width: b.width + 2 * PAD, height: b.height + 2 * PAD, margin: "0 auto" }}>
          {cards.map((t, i) => (
            <MarkedCard
              key={MARKED_CARDS[i]}
              glyph={MARKED_CARDS[i]}
              height={height}
              aria-hidden
              style={{
                position: "absolute",
                left: PAD - b.minX - card.w / 2,
                top: PAD - b.minY - card.h / 2,
                zIndex: t.z,
                transform: `translate(${t.x}px, ${t.y}px) rotate(${t.rotate}deg)`,
              }}
            />
          ))}
        </div>
      </div>
      <figcaption style={{ marginTop: 10, color: INK, fontSize: 13, display: "flex", gap: 14, flexWrap: "wrap" }}>
        {MODES[mode].keys.map((k) => {
          const m = paramMeta(k, card);
          return (
            <span key={k}>
              {m.label} <b style={{ color: "#F3F5F2", fontWeight: 600 }}>{Math.round(used[k] * 10) / 10}{m.unit}</b>
            </span>
          );
        })}
        {adjusted && <span style={{ color: "#F3F5F2" }}>· adjusted for readability</span>}
      </figcaption>
    </figure>
  );
}

const h2: React.CSSProperties = { margin: "48px 0 16px", color: "#F3F5F2", fontSize: 20, fontWeight: 700, letterSpacing: "-0.01em" };

export default function FanCardsLab() {
  return (
    <main style={{ minHeight: "100vh", background: "#0F110F", padding: "48px 40px 80px", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <h1 style={{ margin: 0, color: "#F3F5F2", fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Fan cards lab</h1>
      <p style={{ margin: "8px 0 0", color: INK, fontSize: 15 }}>Step 2: the six layouts, static, at their default parameters (card height 160).</p>

      {FAN_MODES.map((mode) => (
        <section key={mode}>
          <h2 style={h2}>{MODES[mode].label}</h2>
          <StaticFan mode={mode} height={160} />
        </section>
      ))}

      <h2 style={h2}>Readability guard</h2>
      <p style={{ margin: "-4px 0 16px", color: INK, fontSize: 14 }}>Line with spacing 40 asked for: the guard raises it so every letter stays clear.</p>
      <StaticFan mode="line" height={160} params={{ spacing: 40 }} />

      <h2 style={h2}>LinkedIn banner preset</h2>
      <p style={{ margin: "-4px 0 16px", color: INK, fontSize: 14 }}>Arc, card height 118, spread 25°, radius 1300. The 1128 × 191 frame comes in step 4.</p>
      <StaticFan mode="arc" height={118} params={{ spread: 25, radius: 1300 }} />

      <h2 style={h2}>The cards at base size (250 × 312)</h2>
      <div style={{ padding: 32, borderRadius: 16, background: "#F3F5F2", display: "flex", flexWrap: "wrap", gap: 24 }}>
        {MARKED_CARDS.map((g) => (
          <MarkedCard key={g} glyph={g} />
        ))}
      </div>
    </main>
  );
}
