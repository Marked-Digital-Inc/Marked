"use client";

// Highlight Carousel — a row of image cards where exactly one is open at a
// time. The open card takes six shares of the row's width, every other card
// one share, so opening a card squeezes the rest into narrow strips. Each strip
// shows a slice of its image under a dark scrim, its title set vertically, and
// a "+" that opens it. The open card drops the scrim and raises a light panel
// from its bottom edge with an eyebrow, title, one line of copy and a link; its
// "+" turns 45° into an "×", which only marks the open card (one card is
// always open, so there is nothing to close).
//
// No measuring in JS. The root is a size container, so the open card's final
// width can be computed in CSS (--hc-open, see .pgx-hc in marked.css) and given
// to every image and panel up front: an image is always as wide as an open
// card and centred in its own card, so a strip shows the middle of its image
// and opening it simply widens the window; the panel copy is laid out at the
// open width from the start, so it never reflows while the card widens.
//
// ≤900px (viewport) the row turns into a column: strips become 64px horizontal
// bands, titles run horizontally, and the open card takes the height left (the
// registry's mobileHeight sets the total). The column can be taller than the
// screen, so opening a card also scrolls it into view if it would land outside.
//
// Slides come from SLIDES below — swap images and copy there. Images are the
// brand set in assets/pictures (500×624 portraits), imported statically so
// next/image can size and cache them.

import React from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import logoIcon from "@/assets/pictures/01-logo-icon.png";
import letterM from "@/assets/pictures/02-letter-M.png";
import letterA from "@/assets/pictures/03-letter-a.png";
import letterR from "@/assets/pictures/04-letter-r.png";
import letterK from "@/assets/pictures/05-letter-k.png";
import letterE from "@/assets/pictures/06-letter-e.png";
import letterD from "@/assets/pictures/07-letter-d.png";
import greenSquare from "@/assets/pictures/08-green-square.png";

type Slide = {
  img: StaticImageData;
  /** Small uppercase line above the title. */
  eyebrow: string;
  /** Also the vertical label on the collapsed strip, so keep it short. */
  title: string;
  desc: string;
  link: { label: string; href: string };
};

// The brand set reads M-a-r-k-e-d with the full stop last, so the slides walk
// through the site in the same order: who we are, the five services, the work,
// then the call. Service lines are the taglines from lib/md.ts.
const SLIDES: Slide[] = [
  {
    img: logoIcon,
    eyebrow: "Marked Digital",
    title: "Make your mark",
    desc: "The growth partner for ecommerce brands going global.",
    link: { label: "About us", href: "/about" },
  },
  {
    img: letterM,
    eyebrow: "Service 01",
    title: "Expansion",
    desc: "Your customers stopped caring about borders. Your checkout should too.",
    link: { label: "View service", href: "/#services" },
  },
  {
    img: letterA,
    eyebrow: "Service 02",
    title: "Paid media",
    desc: "Ad budgets that behave like investments, not donations to Google.",
    link: { label: "View service", href: "/#services" },
  },
  {
    img: letterR,
    eyebrow: "Service 03",
    title: "Tech stack",
    desc: "14 tools that don't talk to each other isn't a stack. It's a pile.",
    link: { label: "View service", href: "/#services" },
  },
  {
    img: letterK,
    eyebrow: "Service 04",
    title: "Web builds",
    desc: "Your site loads before their doubt does.",
    link: { label: "View service", href: "/#services" },
  },
  {
    img: letterE,
    eyebrow: "Service 05",
    title: "SEO & AEO",
    desc: "AI answers don't have a page 2. You're the answer or you're invisible.",
    link: { label: "View service", href: "/#services" },
  },
  {
    img: letterD,
    eyebrow: "Selected work",
    title: "Case studies",
    desc: "Brands we've taken into new markets, and what it did for revenue.",
    link: { label: "View work", href: "/#work" },
  },
  {
    img: greenSquare,
    eyebrow: "Next step",
    title: "Book a call",
    desc: "Thirty minutes. The fastest path to your next market.",
    link: { label: "Pick a time", href: "/book" },
  },
];

function PlusIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

/** Height of the site's sticky top bar, plus a little air. */
const TOP_CLEARANCE = 76;

/** In the column layout, bring card `next` into view as it opens. Its resting
 *  place is worked out up front (when an earlier card closes, everything below
 *  it moves up), so the scroll runs alongside the animation, not after it. */
function keepInView(row: HTMLElement, from: number, next: number) {
  if (getComputedStyle(row).flexDirection !== "column") return;
  const was = row.children[from].getBoundingClientRect();
  const card = row.children[next].getBoundingClientRect();
  const top = from < next ? card.top - (was.height - card.height) : card.top;
  const bottom = top + was.height;
  const by = top < TOP_CLEARANCE ? top - TOP_CLEARANCE : Math.min(Math.max(0, bottom + 12 - window.innerHeight), top - TOP_CLEARANCE);
  if (by === 0) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: by, behavior: still ? "instant" : "smooth" });
}

export default function HighlightCarousel() {
  const [open, setOpen] = React.useState(0);
  const rowRef = React.useRef<HTMLUListElement>(null);

  const show = (i: number) => {
    if (rowRef.current) keepInView(rowRef.current, open, i);
    setOpen(i);
  };

  return (
    <div className="pgx-hc" style={{ "--hc-n": SLIDES.length } as React.CSSProperties}>
      <ul ref={rowRef} className="pgx-hc-row">
        {SLIDES.map((s, i) => {
          const on = i === open;
          return (
            <li
              key={s.title}
              className={`pgx-hc-card${on ? " is-open" : ""}`}
              // The whole strip is a click target, as in the reference; the
              // "+" button below is the keyboard and screen-reader route.
              onClick={on ? undefined : () => show(i)}
            >
              <div className="pgx-hc-img">
                <Image src={s.img} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" draggable={false} priority={i === 0} />
              </div>
              <div className="pgx-hc-scrim" aria-hidden="true" />
              <span className="pgx-hc-label" aria-hidden="true">
                {s.title}
              </span>

              {/* inert while collapsed: the panel is off-card, and its link
                  must not be tabbable. */}
              <div className="pgx-hc-panel" inert={!on}>
                <div className="pgx-hc-copy">
                  <div className="pgx-hc-eyebrow">{s.eyebrow}</div>
                  <h3 className="pgx-hc-title">{s.title}</h3>
                  <p className="pgx-hc-desc">{s.desc}</p>
                  <Link className="pgx-hc-link" href={s.link.href}>
                    {s.link.label}
                    <span aria-hidden="true"> ›</span>
                  </Link>
                </div>
              </div>

              {/* One element in both states so the "+" rotates into the "×"
                  rather than swapping. Open, it is only a marker (one card is
                  always open, so there is nothing to close): disabled, out of
                  the tab order and hidden from screen readers. */}
              <button
                type="button"
                className="pgx-hc-btn"
                aria-label={`Open ${s.title}`}
                disabled={on}
                aria-hidden={on || undefined}
                onClick={(e) => {
                  e.stopPropagation();
                  show(i);
                }}
              >
                <PlusIcon />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
