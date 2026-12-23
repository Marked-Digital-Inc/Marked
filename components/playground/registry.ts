// The Playground's component list — the one file to touch when a component
// ships. Each entry renders as its own section on /playground (title,
// description, tags, live preview frame) and gets a chrome-free full-screen
// view at /playground/<slug>.
//
// To add one:
//   1. Build the component in components/playground/ (add "use client" if it
//      uses state, effects or event handlers). It should fill its parent —
//      width/height 100% — since it renders inside the preview frame on the
//      index and inside the whole viewport in full screen.
//   2. Import it here and append an entry:
//
//        import HighlightCarousel from "@/components/playground/highlight-carousel";
//        {
//          slug: "highlight-carousel",
//          title: "Highlight Carousel",
//          desc: "Expanding image cards with links",
//          category: "Carousels",
//          Component: HighlightCarousel,
//        },
//
// Sections render in array order; the category chips at the top of the page
// are derived from the entries, in order of first appearance.

import type { ComponentType, CSSProperties } from "react";
import HighlightCarousel from "@/components/playground/highlight-carousel";
import PlatformCluster from "@/components/playground/platform-cluster";

export type PlaygroundItem = {
  /** URL segment for the full-screen view — lowercase, hyphenated, unique. */
  slug: string;
  title: string;
  /** One line under the title. */
  desc: string;
  /** Groups items under a chip at the top of the page (e.g. "Carousels"). */
  category: string;
  /** Preview frame height on the index page. Defaults to 640px. */
  previewHeight?: number;
  /** Height the component needs at 900px wide and below, for one that stacks its
   *  content there. The preview frame takes exactly this, and full screen
   *  scrolls if the screen is shorter. Without it, frames on phones are capped
   *  at 78% of the screen. */
  mobileHeight?: number;
  Component: ComponentType;
};

export const PLAYGROUND: PlaygroundItem[] = [
  {
    slug: "highlight-carousel",
    title: "Highlight Carousel",
    desc: "Expanding image cards with links",
    category: "Carousels",
    // Seven 64px bands and their gaps, 12px margins, and 326px for the open card.
    mobileHeight: 840,
    Component: HighlightCarousel,
  },
  {
    slug: "platform-cluster",
    title: "Platform Cluster",
    desc: "Falling logos that react to scrolling",
    category: "Physics",
    Component: PlatformCluster,
  },
];

export function playgroundItem(slug: string): PlaygroundItem | undefined {
  return PLAYGROUND.find((p) => p.slug === slug);
}

/** mobileHeight as the CSS variable .pg-frame and .pg-fs read (marked.css). */
export function mobileHeightVar(item: PlaygroundItem): CSSProperties {
  return item.mobileHeight ? ({ "--pg-mobile-h": `${item.mobileHeight}px` } as CSSProperties) : {};
}

export function playgroundCategories(): string[] {
  return [...new Set(PLAYGROUND.map((p) => p.category))];
}

/** The id a section carries, so category chips and "back" links can target it. */
export function categoryId(category: string): string {
  return "cat-" + category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
