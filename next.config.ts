import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// Slugs of the custom logos in public/logos, inlined into the bundle for
// lib/local-logos.ts.
const localLogos = readdirSync(join(process.cwd(), "public/logos"))
  .filter((f) => f.endsWith(".svg"))
  .map((f) => f.slice(0, -".svg".length));

const nextConfig: NextConfig = {
  env: { LOCAL_LOGOS: localLogos.join(",") },
};

export default nextConfig;
