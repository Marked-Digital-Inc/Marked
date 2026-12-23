// Full-screen view of one Playground component: the component alone across
// the whole viewport, with a small floating bar to get back. Every registry
// entry is prerendered; any other slug 404s.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PLAYGROUND, playgroundItem, mobileHeightVar } from "@/components/playground/registry";
import FullscreenBar from "@/components/playground/fullscreen-bar";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLAYGROUND.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/playground/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const item = playgroundItem(slug);
  if (!item) return {};
  return {
    title: `${item.title} · Playground`,
    description: item.desc,
    alternates: { canonical: `/playground/${slug}` },
    // The section on /playground is the page worth indexing; this is a tool.
    robots: { index: false },
  };
}

export default async function PlaygroundFullscreen(props: PageProps<"/playground/[slug]">) {
  const { slug } = await props.params;
  const item = playgroundItem(slug);
  if (!item) notFound();
  const { Component } = item;
  return (
    <div className="sg pg-fs" style={mobileHeightVar(item)}>
      <FullscreenBar slug={item.slug} title={item.title} />
      <main className="pg-fs-stage">
        <Component />
      </main>
    </div>
  );
}
