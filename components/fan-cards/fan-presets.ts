// Saved fan configs for the /lab/fan-cards presets menu. The shape matches
// what "Copy config" produces, so a layout tuned in the lab can be pasted
// straight in here (or into a page as MarkedFanCards props).

import type { FanMode, FanParams } from "./fan-layouts";

export interface FanFrame {
  width: number;
  height: number;
  background: string;
  /** Where the deck's centre sits, px from the frame's top. Default: middle. */
  deckCentreY?: number;
}

export interface FanConfig {
  mode: FanMode;
  cardHeight: number;
  params: Partial<FanParams>;
  frame?: FanFrame;
}

export interface FanPreset {
  id: string;
  label: string;
  config: FanConfig;
}

export const FAN_PRESETS: FanPreset[] = [
  {
    id: "linkedin-banner",
    label: "LinkedIn banner",
    // Reproduces the banner already made for LinkedIn: 1128 × 191, cards in an
    // arc on off-white.
    config: {
      mode: "arc",
      cardHeight: 118,
      params: { spread: 25, radius: 1300 },
      frame: { width: 1128, height: 191, background: "#F3F5F2", deckCentreY: 86 },
    },
  },
];
