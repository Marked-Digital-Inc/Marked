"use client";

// The interactive part of /lab/fan-cards. Step 3: switch modes to watch the
// cards move, deal them again, and narrow the stage to see fit="contain" scale
// the fan. The full controls (sliders, frames, presets, copy config) come in
// step 4.

import { useState } from "react";
import MarkedFanCards from "./marked-fan-cards";
import { FAN_MODES, MODES, layoutFan, type FanMode } from "./fan-layouts";
import { CARD_BASE_H, CARD_BASE_W, MARKED_CARDS } from "./marked-card";
import styles from "./fan-lab.module.css";

const BACKGROUNDS = [
  { label: "Off-white", value: "#F3F5F2" },
  { label: "Dark", value: "#0A0B0A" },
];

const CARD_HEIGHT = 160;

export default function FanLab() {
  const [mode, setMode] = useState<FanMode>("arc");
  const [bg, setBg] = useState(BACKGROUNDS[0].value);
  const [width, setWidth] = useState(100);
  const [deal, setDeal] = useState(0);

  const card = { w: (CARD_HEIGHT * CARD_BASE_W) / CARD_BASE_H, h: CARD_HEIGHT };
  const { adjusted } = layoutFan(mode, MARKED_CARDS.length, card);

  return (
    <main className={styles.lab}>
      <h1 className={styles.title}>Fan cards lab</h1>
      <p className={styles.lede}>
        Step 3: the MarkedFanCards component. Switch modes to watch the cards move (600ms on the brand ease, 40ms apart), deal them
        again, hover a card to lift it, and narrow the stage to see fit=&quot;contain&quot; scale the fan.
      </p>

      <div className={styles.panel}>
        <div className={styles.segmented} role="group" aria-label="Mode">
          {FAN_MODES.map((m) => (
            <button key={m} type="button" className={`${styles.seg} ${styles.mode}`} aria-pressed={m === mode} onClick={() => setMode(m)}>
              {MODES[m].label}
            </button>
          ))}
        </div>

        <button type="button" className={styles.btn} onClick={() => setDeal((d) => d + 1)}>
          Deal again
        </button>

        <div className={styles.group}>
          Background
          <div className={styles.segmented} role="group" aria-label="Background">
            {BACKGROUNDS.map((b) => (
              <button key={b.value} type="button" className={styles.seg} aria-pressed={b.value === bg} onClick={() => setBg(b.value)}>
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <label className={styles.group}>
          Stage width
          <input className={styles.range} type="range" min={30} max={100} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
          <span className={styles.value}>{width}%</span>
        </label>
      </div>

      <div className={styles.stageWrap}>
        <div className={styles.stage} style={{ width: `${width}%`, background: bg }}>
          <MarkedFanCards key={deal} mode={mode} cardHeight={CARD_HEIGHT} fit="contain" />
        </div>
      </div>
      <p className={styles.note}>
        Card height {CARD_HEIGHT}, default parameters{adjusted ? " (adjusted for readability)" : ""}. With reduced motion turned on in your
        system settings, the cards appear in place and nothing moves.
      </p>
    </main>
  );
}
