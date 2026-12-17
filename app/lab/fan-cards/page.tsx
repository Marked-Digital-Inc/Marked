// /lab/fan-cards — the Marked fan cards lab. Kept out of the main nav, the
// sitemap and search results.
//
// Step 1 of the build (see the fan cards spec): the eight cards side by side
// at base size, on both stage backgrounds, for checking colours, radius and
// glyph centring. Layouts, motion and the controls come in later steps.

import type { Metadata } from "next";
import MarkedCard, { MARKED_CARDS } from "@/components/fan-cards/marked-card";

export const metadata: Metadata = {
  title: "Fan cards lab",
  robots: { index: false, follow: false },
};

const STAGES = [
  { label: "Off-white #F3F5F2", bg: "#F3F5F2", ink: "#5C625B" },
  { label: "Dark #0A0B0A", bg: "#0A0B0A", ink: "#8E948C" },
];

export default function FanCardsLab() {
  return (
    <main style={{ minHeight: "100vh", background: "#0F110F", padding: "48px 40px 80px", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <h1 style={{ margin: 0, color: "#F3F5F2", fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Fan cards lab</h1>
      <p style={{ margin: "8px 0 0", color: "#8E948C", fontSize: 15 }}>Step 1: the eight cards at base size (250 × 312).</p>
      {STAGES.map((s) => (
        <section key={s.bg} style={{ marginTop: 32, padding: 32, borderRadius: 16, background: s.bg, border: "1px solid rgba(255,255,255,0.085)" }}>
          <div style={{ marginBottom: 20, color: s.ink, fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>{s.label}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
            {MARKED_CARDS.map((g) => (
              <MarkedCard key={g} glyph={g} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
