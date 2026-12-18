"use client";

// The interactive part of /lab/fan-cards: a stage for the fan and the controls
// for picking and tuning its layout.
//
// Stage: a background (dark or off-white) and a size frame. "Free" fills the
// stage and scales the fan to fit; the fixed frames (LinkedIn company and
// profile banners, Instagram square) draw at their true pixel size, scaled down
// on screen only when they don't fit, with the deck's centre at deckCentreY.
//
// Controls: mode, the current mode's parameters, card height, presets, and
// "Copy config", which copies { mode, cardHeight, params } (plus the frame,
// when a fixed one is chosen) in the same shape as FAN_PRESETS.
//
// Export: renders the current frame (or the free stage) to PNG at 1× or 2×
// with html-to-image, loaded only when first used. The cards are snapped to
// their final layout for the capture, and the font is awaited first.

import type React from "react";
import { useEffect, useRef, useState } from "react";
import MarkedFanCards from "./marked-fan-cards";
import { FAN_MODES, MODES, layoutFan, paramMeta, resolveParams, type FanMode, type FanParams, type ParamKey } from "./fan-layouts";
import { CARD_BASE_H, CARD_BASE_W, MARKED_CARDS } from "./marked-card";
import { FAN_PRESETS, type FanConfig } from "./fan-presets";
import styles from "./fan-lab.module.css";

const BACKGROUNDS = [
  { label: "Dark", value: "#0A0B0A" },
  { label: "Off-white", value: "#F3F5F2" },
];

const FRAMES = [
  { id: "free", label: "Free", detail: "Fills the stage" },
  { id: "li-company", label: "LinkedIn company", detail: "1128 × 191", width: 1128, height: 191 },
  { id: "li-profile", label: "LinkedIn profile", detail: "1584 × 396", width: 1584, height: 396 },
  { id: "ig-square", label: "Instagram square", detail: "1080 × 1080", width: 1080, height: 1080 },
] as const;

type FrameId = (typeof FRAMES)[number]["id"];

const CARD_H = { min: 40, max: 312 };

/** Round a slider value to its step for display and copying. */
function tidy(v: number, step: number) {
  const d = step < 1 ? 1 : 0;
  return Number(v.toFixed(d));
}

export default function FanLab() {
  const [mode, setMode] = useState<FanMode>("arc");
  const [cardHeight, setCardHeight] = useState(160);
  // Each mode keeps its own tweaks, so switching modes and back loses nothing.
  const [overrides, setOverrides] = useState<Partial<Record<FanMode, Partial<FanParams>>>>({});
  const [allowOverlap, setAllowOverlap] = useState(false);
  const [bg, setBg] = useState(BACKGROUNDS[1].value);
  const [frameId, setFrameId] = useState<FrameId>("free");
  const [deckCentreY, setDeckCentreY] = useState<number | null>(null);
  const [deal, setDeal] = useState(0);
  const [presetId, setPresetId] = useState("");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState<1 | 2 | null>(null);
  const [exportError, setExportError] = useState(false);
  // The element a capture is taken from: the fixed frame, or the free stage.
  const [captureEl, setCaptureEl] = useState<HTMLDivElement | null>(null);
  const [freeSize, setFreeSize] = useState<{ w: number; h: number } | null>(null);

  const card = { w: (cardHeight * CARD_BASE_W) / CARD_BASE_H, h: cardHeight };
  const params = overrides[mode] ?? {};
  const requested = resolveParams(mode, card, params);
  const { params: used, adjusted } = layoutFan(mode, MARKED_CARDS.length, card, params, { allowOverlap });
  const keys = MODES[mode].keys;
  const frame = FRAMES.find((f) => f.id === frameId)!;
  const fixed = "width" in frame ? frame : null;
  const centreY = fixed ? (deckCentreY ?? fixed.height / 2) : 0;

  // Fit a fixed frame to the stage column: true pixels inside, scaled down on
  // screen when it's wider than the column or taller than most of the window.
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<{ w: number; maxH: number } | null>(null);
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setArea({ w: entry.contentRect.width, maxH: window.innerHeight * 0.72 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const frameScale = fixed && area ? Math.min(1, area.w / fixed.width, area.maxH / fixed.height) : null;

  const setParam = (k: ParamKey, v: number) => {
    setPresetId("");
    setOverrides((o) => ({ ...o, [mode]: { ...o[mode], [k]: v } }));
  };

  const pickFrame = (id: FrameId) => {
    setPresetId("");
    setFrameId(id);
    setDeckCentreY(null);
  };

  const loadPreset = (id: string) => {
    setPresetId(id);
    const preset = FAN_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    const { config } = preset;
    setMode(config.mode);
    setCardHeight(config.cardHeight);
    setOverrides((o) => ({ ...o, [config.mode]: { ...config.params } }));
    if (config.frame) {
      const f = config.frame;
      const match = FRAMES.find((fr) => "width" in fr && fr.width === f.width && fr.height === f.height);
      setFrameId(match ? match.id : "free");
      setBg(f.background);
      setDeckCentreY(f.deckCentreY ?? null);
    }
    setDeal((d) => d + 1);
  };

  const config: FanConfig = {
    mode,
    cardHeight,
    params: Object.fromEntries(keys.map((k) => [k, tidy(requested[k], paramMeta(k, card).step)])),
    ...(fixed ? { frame: { width: fixed.width, height: fixed.height, background: bg, deckCentreY: Math.round(centreY) } } : {}),
  };

  const copyConfig = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked (e.g. an insecure context): leave the button as is.
    }
  };

  // The free stage exports at whatever size it is on screen.
  useEffect(() => {
    if (!captureEl || fixed) return;
    const ro = new ResizeObserver(() => setFreeSize({ w: captureEl.clientWidth, h: captureEl.clientHeight }));
    ro.observe(captureEl);
    return () => ro.disconnect();
  }, [captureEl, fixed]);

  /** The size a capture comes out at, before the pixel ratio. */
  const size = fixed ? { w: fixed.width, h: fixed.height } : freeSize;

  const exportPng = async (ratio: 1 | 2) => {
    if (!size || !captureEl || exporting) return;
    setExportError(false);
    // Turning animation off snaps every card to its final layout; wait for
    // that render to land, and for the font, before capturing.
    setExporting(ratio);
    try {
      await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const { toPng } = await import("html-to-image");
      const url = await toPng(captureEl, {
        pixelRatio: ratio,
        width: size.w,
        height: size.h,
        // The on-screen fitting (scale, hairline, rounded corners) isn't part
        // of the image.
        style: { transform: "none", border: "0", borderRadius: "0", outline: "none" },
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = `marked-fan-${mode}-${size.w}x${size.h}@${ratio}x.png`;
      a.click();
    } catch {
      setExportError(true);
    } finally {
      setExporting(null);
    }
  };

  const fan = (
    <MarkedFanCards
      key={deal}
      animate={exporting === null}
      mode={mode}
      cardHeight={cardHeight}
      params={params}
      allowOverlap={allowOverlap}
      fit={fixed ? "none" : "contain"}
      // In a fixed frame the deck is a zero-height line at deckCentreY, so the
      // layout's origin lands exactly there.
      style={fixed ? { position: "absolute", left: 0, top: centreY, height: 0, minHeight: 0 } : undefined}
    />
  );

  return (
    <main className={styles.lab}>
      <header>
        <h1 className={styles.title}>Fan cards lab</h1>
        <p className={styles.lede}>Pick a layout, tune it, and copy the config into a page. Hover a card to lift it.</p>
      </header>

      <div className={styles.workspace}>
        <section className={styles.stageCol} aria-label="Stage">
          <div ref={areaRef} className={styles.stageArea}>
            {fixed ? (
              <div
                className={styles.frameOuter}
                style={frameScale ? { width: fixed.width * frameScale, height: fixed.height * frameScale } : { visibility: "hidden" }}
              >
                <div ref={setCaptureEl} className={styles.frame} style={{ width: fixed.width, height: fixed.height, background: bg, transform: `scale(${frameScale ?? 1})` }}>
                  {fan}
                </div>
              </div>
            ) : (
              <div ref={setCaptureEl} className={styles.free} style={{ background: bg }}>
                {fan}
              </div>
            )}
          </div>
          <p className={styles.meta}>
            {fixed
              ? `${fixed.width} × ${fixed.height}${frameScale && frameScale < 1 ? ` · shown at ${Math.round(frameScale * 100)}%` : " · actual size"}`
              : "Free · the fan scales down to fit"}
          </p>
        </section>

        <aside className={styles.controls} aria-label="Controls">
          <div className={styles.section}>
            <label className={styles.label} htmlFor="fan-preset">
              Preset
            </label>
            <select id="fan-preset" className={styles.select} value={presetId} onChange={(e) => loadPreset(e.target.value)}>
              <option value="">Custom</option>
              {FAN_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.section}>
            <span className={styles.label} id="fan-mode">
              Mode
            </span>
            <div className={`${styles.segmented} ${styles.modes}`} role="group" aria-labelledby="fan-mode">
              {FAN_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`${styles.seg} ${styles.mode}`}
                  aria-pressed={m === mode}
                  onClick={() => {
                    setPresetId("");
                    setMode(m);
                  }}
                >
                  {MODES[m].label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHead}>
              <span className={styles.label}>Layout</span>
              <button
                type="button"
                className={styles.link}
                onClick={() => {
                  setPresetId("");
                  setOverrides((o) => ({ ...o, [mode]: {} }));
                }}
              >
                Reset
              </button>
            </div>
            {keys.map((k) => {
              const m = paramMeta(k, card);
              return (
                <Slider
                  key={k}
                  id={`fan-${k}`}
                  label={m.label}
                  min={m.min}
                  max={m.max}
                  step={m.step}
                  value={requested[k]}
                  display={`${tidy(requested[k], m.step)}${m.unit}`}
                  onChange={(v) => setParam(k, v)}
                />
              );
            })}
            <Slider
              id="fan-card-height"
              label="Card height"
              min={CARD_H.min}
              max={CARD_H.max}
              step={1}
              value={cardHeight}
              display={`${cardHeight}px`}
              onChange={(v) => {
                setPresetId("");
                setCardHeight(v);
              }}
            />
            {adjusted && (
              <p className={styles.adjusted} role="status">
                Adjusted for readability:{" "}
                {keys
                  .filter((k) => Math.abs(used[k] - requested[k]) > 1e-6)
                  .map((k) => {
                    const m = paramMeta(k, card);
                    return `${m.label.toLowerCase()} ${tidy(used[k], m.step)}${m.unit}`;
                  })
                  .join(", ")}
              </p>
            )}
            <label className={styles.check}>
              <input type="checkbox" checked={allowOverlap} onChange={(e) => setAllowOverlap(e.target.checked)} />
              Allow overlap (turns the readability guard off)
            </label>
          </div>

          <div className={styles.section}>
            <span className={styles.label} id="fan-bg">
              Background
            </span>
            <div className={styles.segmented} role="group" aria-labelledby="fan-bg">
              {BACKGROUNDS.map((b) => (
                <button key={b.value} type="button" className={styles.seg} aria-pressed={b.value === bg} onClick={() => setBg(b.value)}>
                  <span className={styles.swatch} style={{ background: b.value }} />
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <span className={styles.label} id="fan-frame">
              Frame
            </span>
            <div className={styles.frames} role="group" aria-labelledby="fan-frame">
              {FRAMES.map((f) => (
                <button key={f.id} type="button" className={styles.frameBtn} aria-pressed={f.id === frameId} onClick={() => pickFrame(f.id)}>
                  {f.label}
                  <span>{f.detail}</span>
                </button>
              ))}
            </div>
            {fixed && (
              <Slider
                id="fan-centre-y"
                label="Deck centre Y"
                min={0}
                max={fixed.height}
                step={1}
                value={centreY}
                display={`${Math.round(centreY)}px`}
                onChange={(v) => {
                  setPresetId("");
                  setDeckCentreY(v);
                }}
              />
            )}
          </div>

          <div className={`${styles.section} ${styles.actions}`}>
            <button type="button" className={styles.btn} onClick={() => setDeal((d) => d + 1)}>
              Deal again
            </button>
            <button type="button" className={`${styles.btn} ${styles.primary}`} onClick={copyConfig}>
              {copied ? "Copied" : "Copy config"}
            </button>
          </div>

          <div className={styles.section}>
            <span className={styles.label} id="fan-export">
              Export PNG
            </span>
            <div className={styles.actions} role="group" aria-labelledby="fan-export">
              {([1, 2] as const).map((r) => (
                <button key={r} type="button" className={`${styles.btn} ${styles.exportBtn}`} disabled={exporting !== null} onClick={() => exportPng(r)}>
                  {exporting === r ? "Exporting…" : `${r}×`}
                  {size && <span>{`${size.w * r} × ${size.h * r}`}</span>}
                </button>
              ))}
            </div>
            {exportError && (
              <p className={styles.adjusted} role="status">
                Export failed. Try again, or use a different browser.
              </p>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

function Slider({
  id,
  label,
  min,
  max,
  step,
  value,
  display,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  onChange: (v: number) => void;
}) {
  // Keep the thumb on the track when a preset's value sits outside the range.
  const shown = Math.min(max, Math.max(min, value));
  return (
    <div className={styles.slider}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id} className={styles.value}>
        {display}
      </output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={shown}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
