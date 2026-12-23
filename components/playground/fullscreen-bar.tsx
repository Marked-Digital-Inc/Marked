"use client";

// The floating bar over a full-screen Playground view: back to the component's
// section on /playground, plus Escape as a keyboard shortcut for the same.
// Kept small and pinned top-left so it covers as little of the component as
// possible.

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function FullscreenBar({ slug, title }: { slug: string; title: string }) {
  const router = useRouter();
  const back = `/playground#${slug}`;

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(back);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, back]);

  return (
    <header className="pg-fs-bar">
      <Link href={back} className="pg-fs-back" aria-label="Close full screen and return to the Playground">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
      </Link>
      <span className="pg-fs-title">{title}</span>
      <kbd className="pg-fs-kbd">Esc</kbd>
    </header>
  );
}
