// /lab/fan-cards — the Marked fan cards lab. Kept out of the main nav, the
// sitemap and search results. The page is a server component for its
// metadata; everything interactive lives in FanLab.

import type { Metadata } from "next";
import FanLab from "@/components/fan-cards/fan-lab";

export const metadata: Metadata = {
  title: "Fan cards lab",
  robots: { index: false, follow: false },
};

export default function FanCardsLab() {
  return <FanLab />;
}
