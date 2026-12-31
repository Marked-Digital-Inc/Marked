import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// Slugs of the custom logos in public/logos, inlined into the bundle for
// lib/local-logos.ts.
const localLogos = readdirSync(join(process.cwd(), "public/logos"))
  .filter((f) => f.endsWith(".svg"))
  .map((f) => f.slice(0, -".svg".length));

// Sent with every page. frame-ancestors and X-Frame-Options stop other sites
// from embedding this one in a frame (clickjacking).
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  env: { LOCAL_LOGOS: localLogos.join(",") },
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;