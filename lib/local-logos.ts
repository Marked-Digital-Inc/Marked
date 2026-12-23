// Custom brand logos live in /public/logos/<slug>.svg. next.config.ts lists the
// files that exist at build time, so a platform without one goes straight to
// its fallback instead of requesting a file that isn't there. Each of those
// misses used to download the whole 404 page.
const LOCAL_LOGOS = new Set((process.env.LOCAL_LOGOS ?? "").split(",").filter(Boolean));

export function localLogoUrl(slug?: string): string | undefined {
  return slug && LOCAL_LOGOS.has(slug) ? `/logos/${slug}.svg` : undefined;
}
