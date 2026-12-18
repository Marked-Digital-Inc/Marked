// Fan layouts for the Marked cards. Each mode is a pure function of the card
// count, the card size and its parameters, returning one transform per card:
// { x, y, rotate, z }, with x/y the offset of the card's centre from the
// deck's centre (px, y down), rotate in degrees, z the stacking order.
//
// Card order is always left to right, and each card sits on top of the one
// before it (z = i), like a hand of cards.
//
// Readability guard: no card may cover the letter of the card beneath it.
// That holds while neighbouring centres are at least READABLE_STEP × card
// width apart, so layoutFan clamps the offending parameter up to that minimum
// unless allowOverlap is set, and reports that it did.
//
// To add a mode: add it to FanMode, give it defaults and slider ranges in
// MODES, and a case in layoutFan.

export type FanMode = "arc" | "line" | "cascade" | "stack" | "spread" | "wave";

export const FAN_MODES: FanMode[] = ["arc", "line", "cascade", "stack", "spread", "wave"];

/** Every mode's parameters in one bag; a mode reads only its own (MODES[m].keys). */
export interface FanParams {
  /** arc: total angle, degrees. */
  spread: number;
  /** arc: distance from the pivot to the middle cards' centre, px. */
  radius: number;
  /** line, stack, wave: px between neighbouring card centres. */
  spacing: number;
  /** cascade: px each card steps right. */
  stepX: number;
  /** cascade: px each card steps down. */
  stepY: number;
  /** stack: max rotation either way, degrees. */
  jitter: number;
  /** stack: seed for the pile's randomness, so it's repeatable. */
  seed: number;
  /** spread: px of clear space between cards. */
  gap: number;
  /** wave: px the cards rise and fall. */
  amplitude: number;
  /** wave: max tilt, degrees, following the curve's slope. */
  rotation: number;
}

export interface CardTransform {
  x: number;
  y: number;
  rotate: number;
  z: number;
}

export interface CardSize {
  w: number;
  h: number;
}

/** Neighbouring centres at least this × card width apart keep every letter clear. */
export const READABLE_STEP = 0.86;

export type ParamKey = keyof FanParams;

export interface ParamMeta {
  label: string;
  unit: "px" | "°" | "";
  min: number;
  max: number;
  step: number;
}

interface ModeDef {
  label: string;
  /** The parameters this mode reads, in slider order. */
  keys: ParamKey[];
  /** Defaults for a card of the given size. Size-relative, so every card
   *  height starts from the same look. */
  defaults: (c: CardSize) => Partial<FanParams>;
}

export const MODES: Record<FanMode, ModeDef> = {
  arc: {
    label: "Arc",
    keys: ["spread", "radius"],
    defaults: ({ w }) => ({ spread: 25, radius: Math.round(14 * w) }),
  },
  line: {
    label: "Line",
    keys: ["spacing"],
    defaults: ({ w }) => ({ spacing: Math.round(0.9 * w) }),
  },
  cascade: {
    label: "Cascade",
    keys: ["stepX", "stepY"],
    defaults: ({ w, h }) => ({ stepX: Math.round(0.9 * w), stepY: Math.round(0.1 * h) }),
  },
  stack: {
    label: "Stack",
    keys: ["spacing", "jitter", "seed"],
    defaults: ({ w }) => ({ spacing: Math.round(0.92 * w), jitter: 5, seed: 7 }),
  },
  spread: {
    label: "Spread",
    keys: ["gap"],
    defaults: ({ w }) => ({ gap: Math.round(0.08 * w) }),
  },
  wave: {
    label: "Wave",
    keys: ["spacing", "amplitude", "rotation"],
    defaults: ({ w, h }) => ({ spacing: Math.round(0.92 * w), amplitude: Math.round(0.12 * h), rotation: 6 }),
  },
};

/** Slider ranges for a card of the given size (px ranges scale with it). */
export function paramMeta(key: ParamKey, { w, h }: CardSize): ParamMeta {
  switch (key) {
    case "spread":
      return { label: "Spread", unit: "°", min: 0, max: 90, step: 1 };
    case "radius":
      return { label: "Radius", unit: "px", min: Math.round(2 * w), max: Math.round(40 * w), step: 1 };
    case "spacing":
      return { label: "Spacing", unit: "px", min: 0, max: Math.round(1.6 * w), step: 1 };
    case "stepX":
      return { label: "Step X", unit: "px", min: 0, max: Math.round(1.6 * w), step: 1 };
    case "stepY":
      return { label: "Step Y", unit: "px", min: Math.round(-0.4 * h), max: Math.round(0.4 * h), step: 1 };
    case "jitter":
      return { label: "Jitter", unit: "°", min: 0, max: 12, step: 0.5 };
    case "seed":
      return { label: "Seed", unit: "", min: 1, max: 99, step: 1 };
    case "gap":
      return { label: "Gap", unit: "px", min: 0, max: Math.round(0.8 * w), step: 1 };
    case "amplitude":
      return { label: "Amplitude", unit: "px", min: 0, max: Math.round(0.5 * h), step: 1 };
    case "rotation":
      return { label: "Rotation", unit: "°", min: 0, max: 15, step: 0.5 };
  }
}

/** The mode's defaults for this card size, with `params` merged over them. */
export function resolveParams(mode: FanMode, card: CardSize, params?: Partial<FanParams>): FanParams {
  const base: FanParams = { spread: 0, radius: 0, spacing: 0, stepX: 0, stepY: 0, jitter: 0, seed: 1, gap: 0, amplitude: 0, rotation: 0 };
  return { ...base, ...MODES[mode].defaults(card), ...params };
}

/** Small, fast, seeded PRNG (mulberry32), so a stack's pile is repeatable. */
function rng(seed: number) {
  let a = Math.floor(seed) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RAD = Math.PI / 180;

/** Extra stack spacing per unit of sin(jitter), × card height. Found by
 *  sweeping every seed and jitter against the letters' ink boxes (0.1 is
 *  the least that passes; 0.2 leaves a margin). */
const STACK_TILT_ALLOWANCE = 0.2;

/** x for card i in a centred row with step `s`. */
const rowX = (i: number, n: number, s: number) => (i - (n - 1) / 2) * s;

export interface FanLayout {
  cards: CardTransform[];
  /** The parameters actually used, after the readability guard. */
  params: FanParams;
  /** True when the guard changed a parameter. */
  adjusted: boolean;
}

export function layoutFan(
  mode: FanMode,
  n: number,
  card: CardSize,
  params?: Partial<FanParams>,
  { allowOverlap = false }: { allowOverlap?: boolean } = {},
): FanLayout {
  const p = resolveParams(mode, card, params);
  const min = READABLE_STEP * card.w;
  const guard = !allowOverlap && n > 1;
  let adjusted = false;
  /** Raise p[k] to at least `floor`, noting it when that changes anything. */
  const atLeast = (k: ParamKey, floor: number) => {
    if (p[k] < floor - 1e-9) {
      p[k] = floor;
      adjusted = true;
    }
  };

  const cards: CardTransform[] = [];
  switch (mode) {
    case "arc": {
      // Centre distance is radius × sin(spread / (n − 1)). Keep the spread the
      // user chose and push the pivot further out; a spread too small for any
      // sensible radius (≤ 40 card widths) is raised as well.
      if (guard) {
        const maxR = 40 * card.w;
        const step = (p.spread / Math.max(1, n - 1)) * RAD;
        const needR = step > 0 ? min / Math.sin(Math.min(step, Math.PI / 2)) : Infinity;
        if (needR > maxR) {
          atLeast("radius", maxR);
          atLeast("spread", (Math.asin(min / p.radius) / RAD) * (n - 1));
        } else {
          atLeast("radius", needR);
        }
      }
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? -p.spread / 2 + (p.spread * i) / (n - 1) : 0;
        const theta = t * RAD;
        cards.push({ x: p.radius * Math.sin(theta), y: p.radius * (1 - Math.cos(theta)), rotate: t, z: i });
      }
      break;
    }
    case "line": {
      if (guard) atLeast("spacing", min);
      for (let i = 0; i < n; i++) cards.push({ x: rowX(i, n, p.spacing), y: 0, rotate: 0, z: i });
      break;
    }
    case "cascade": {
      if (guard) atLeast("stepX", min);
      for (let i = 0; i < n; i++) cards.push({ x: rowX(i, n, p.stepX), y: rowX(i, n, p.stepY), rotate: 0, z: i });
      break;
    }
    case "stack": {
      // A loose, hand-dropped row: each card tilted up to ±jitter and nudged
      // up or down, seeded so the same seed always drops the same way. The
      // spacing is what keeps it readable; with allowOverlap and a small
      // spacing it closes up into a true pile.
      // Neighbours tilted towards each other swing their corners inward, so
      // the minimum spacing grows with the jitter.
      if (guard) atLeast("spacing", min + STACK_TILT_ALLOWANCE * card.h * Math.sin(p.jitter * RAD));
      const r = rng(p.seed);
      for (let i = 0; i < n; i++) {
        const rotate = (r() * 2 - 1) * p.jitter;
        const y = (r() * 2 - 1) * (p.jitter / 12) * 0.06 * card.h;
        cards.push({ x: rowX(i, n, p.spacing), y, rotate, z: i });
      }
      break;
    }
    case "spread": {
      // Flat, no overlap: the gap can't go negative.
      if (!allowOverlap) atLeast("gap", 0);
      for (let i = 0; i < n; i++) cards.push({ x: rowX(i, n, card.w + p.gap), y: 0, rotate: 0, z: i });
      break;
    }
    case "wave": {
      // One full sine period across the deck; each card tilts with the slope.
      if (guard) atLeast("spacing", min);
      for (let i = 0; i < n; i++) {
        const phase = n > 1 ? (i / (n - 1)) * 2 * Math.PI : 0;
        cards.push({ x: rowX(i, n, p.spacing), y: -p.amplitude * Math.sin(phase), rotate: -p.rotation * Math.cos(phase), z: i });
      }
      break;
    }
  }
  return { cards, params: p, adjusted };
}

/** Bounding box of the whole deck, rotation included, relative to the deck's
 *  centre. Used to size static stages and, later, by fit="contain". */
export function fanBounds(cards: CardTransform[], { w, h }: CardSize) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const c of cards) {
    const a = c.rotate * RAD;
    const hw = (Math.abs(Math.cos(a)) * w + Math.abs(Math.sin(a)) * h) / 2;
    const hh = (Math.abs(Math.sin(a)) * w + Math.abs(Math.cos(a)) * h) / 2;
    minX = Math.min(minX, c.x - hw);
    maxX = Math.max(maxX, c.x + hw);
    minY = Math.min(minY, c.y - hh);
    maxY = Math.max(maxY, c.y + hh);
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}
