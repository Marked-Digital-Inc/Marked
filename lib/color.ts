export function hexToRgba(hex: string, a: number) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
  if (!m) return hex;
  return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
}

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

// WCAG relative luminance.
function luminance(c: number[]) {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// A brand color (#rrggbb) for small text on a chip tinted with that same color
// at `tint` opacity over a dark panel. Deep blues and purples are too dark to
// read there, so they're lightened just until they reach 4.5:1 (WCAG AA).
// Colors that already pass come back unchanged.
export function readableOnTint(hex: string, tint: number, panel = "#141614") {
  if (!/^#[a-f\d]{6}$/i.test(hex)) return hex;
  const brand = rgb(hex);
  const base = rgb(panel);
  const bg = luminance(brand.map((v, i) => v * tint + base[i] * (1 - tint)));
  for (let mix = 0; mix < 1; mix += 0.05) {
    const c = brand.map((v) => Math.round(v + (255 - v) * mix));
    if ((luminance(c) + 0.05) / (bg + 0.05) >= 4.5) return mix === 0 ? hex : `rgb(${c.join(",")})`;
  }
  return "#fff";
}
