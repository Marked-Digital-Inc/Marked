# vgpu in Next.js projects deployed on Vercel

House recipe for Marked Digital projects (Next.js App Router on Vercel). It condenses the
bundled `nextjs.md` and `shipping-to-production.md` guides as of vgpu 0.6. The project's
installed docs still win: run `docs cat nextjs.md` through the local CLI before wiring a new
project, and follow it wherever it differs from this page.

## 1. Install

```sh
pnpm add vgpu @vgpu/wgsl
pnpm add -D @webgpu/types
```

Install `@vgpu/wgsl` in the same package that owns `next.config.ts`, at the release the
installed `vgpu` depends on (`pnpm ls @vgpu/wgsl`). Without it, Next fails to load the config
with `Cannot find module '@vgpu/wgsl/next'`. Vercel installs dev dependencies during the build,
so `devDependencies` is fine there.

For Claude Code in the repo, also add the upstream skill so agents get version-matched docs:

```sh
npx skills add vercel-labs/vgpu
```

## 2. next.config.ts (Turbopack, Next 15.5+ / 16)

```ts
import type { NextConfig } from "next";
import { wgslTurbopackRule } from "@vgpu/wgsl/next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.wgsl": wgslTurbopackRule({ minify: true }),
    },
  },
};

export default nextConfig;
```

Spread any existing `turbopack.rules` instead of replacing them. If the project builds with
`--webpack`, use the webpack loader block from `nextjs.md` instead (webpack ignores
`turbopack.rules`).

Why the helper and not a hand-written rule: Vercel restores `.next/cache` between deployments.
`wgslTurbopackRule()` hashes the installed compiler into the rule, so upgrading `@vgpu/wgsl`
rebuilds every shader instead of serving stale output that throws
`VGPU-SHADER-SOURCE-UNPREPARED` in production. With a hand-written rule, redeploy once without
the build cache after an upgrade.

## 3. Type `.wgsl` imports

```ts
// src/wgsl-env.d.ts
/// <reference types="@vgpu/wgsl/wgsl-types" />
```

The default export is a prepared `ShaderSource` object, not a string. Pass it straight to
`effect()` / `draw()`.

## 4. Client component with cleanup and a fallback

WebGPU is browser-only and not available in every browser, so every canvas ships with a static
fallback. `init()` throws `VGPU-RING1-UNSUPPORTED` when WebGPU or an adapter is unavailable.

```ts
// src/components/shader-bg/start.ts
import { clock, effect, frame, frameLoop, init, surface } from "vgpu";
import type { FrameLoopHandle } from "vgpu";
import shader from "./bg.wgsl";

export function startShader(
  canvas: HTMLCanvasElement,
  onUnsupported: () => void,
): () => void {
  let disposed = false;
  let loop: FrameLoopHandle | undefined;
  let gpu: Awaited<ReturnType<typeof init>> | undefined;

  void (async () => {
    try {
      gpu = await init();
    } catch {
      if (!disposed) onUnsupported();
      return;
    }
    if (disposed) return gpu.dispose();

    const s = surface(gpu, canvas, { dpr: [1, 2] });
    const fx = effect(gpu, shader, {
      label: "bg",
      set: { params: { time: 0, texel: s.texelSize } },
    });
    const g = gpu;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drawStill = () => frame(g, (f) => f.pass(s, fx));

    s.onResize(() => {
      fx.set({ params: { texel: s.texelSize } });
      if (reduceMotion) drawStill();
    });

    if (reduceMotion) {
      drawStill(); // one still frame, no loop
      return;
    }

    const time = clock(g);
    loop = frameLoop(
      g,
      (f) => {
        fx.set({ params: { time: time.time } });
        f.pass(s, fx);
      },
      { fps: 30 }, // ambient backgrounds rarely need 60
    );
  })();

  return () => {
    disposed = true;
    loop?.stop();
    gpu?.dispose();
  };
}
```

```tsx
// src/components/shader-bg/index.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { startShader } from "./start";

export function ShaderBg({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return startShader(canvas, () => setUnsupported(true));
  }, []);

  if (unsupported) return <div className={`shader-fallback ${className ?? ""}`} aria-hidden />;
  return <canvas ref={ref} className={className} aria-hidden />;
}
```

Notes:

- The cleanup matters: React strict mode mounts effects twice, and without `stop()` plus
  `dispose()` each remount leaks a device and a loop.
- Import the component with `next/dynamic` and `{ ssr: false }` when it sits above the fold and
  you want it out of the server bundle.
- The fallback is plain CSS. On Marked Digital's own surfaces use the Signal look
  (`#0A0B0A` base, one `#1FA85F` radial glow top-right). Client sites use the client's palette.
- Ambient backgrounds: keep the `fps` cap and consider a Low quality tier for phones
  (`docs cat adaptive-quality.md`).

## 5. Validate shaders outside `next build`

`next build` prepares and reflects each `.wgsl` file but never validates it against a WebGPU
device, so a shader the device rejects still deploys green on Vercel. Gate it separately:

```sh
pnpm exec vgpu check src/components/shader-bg/bg.wgsl --require-validation
```

Vercel build machines have no GPU, so keep this check in CI (for example GitHub Actions) or a
pre-commit hook rather than the Vercel build command. On a GPU-less runner, run
`pnpm exec vgpu doctor` first and apply the fix it prints (usually
`npx vgpu install-software-renderer`) until it reports healthy.

## 6. Before calling it done

Run the bundled pre-PR checklist (`docs cat shipping-to-production.md`): check every touched
`.wgsl` module, confirm no `VGPU-*` errors in the console on a fresh load of the preview
deployment, pre-warm pipelines with `compile()`, and list any cheaper alternatives with a
measured number next to each.
