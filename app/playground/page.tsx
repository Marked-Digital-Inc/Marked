import type { Metadata } from "next";
import PlaygroundPage from "@/components/playground-page";

export const metadata: Metadata = {
  title: "Playground",
  description: "Interactive website components from Marked Digital builds. Try each one in place, or open it full screen.",
  alternates: { canonical: "/playground" },
};

export default function Playground() {
  return <PlaygroundPage />;
}
