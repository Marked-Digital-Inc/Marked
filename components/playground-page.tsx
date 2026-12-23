// Playground — a gallery of website components, one section per component.
// Each section is a header row (title, description, component/category tags,
// a "Full screen" button) over a live preview frame. The button opens
// /playground/<slug>, which renders the component alone across the whole
// viewport (app/playground/[slug]/page.tsx).
//
// The list itself lives in components/playground/registry.ts. No hooks here,
// so like book-page.tsx this stays a server component; the components in the
// registry bring their own "use client" where they need it.

import Link from "next/link";
import { MD, C, navHref } from "@/lib/md";
import { MarkLogo } from "@/components/shared";
import { MobileMenu, NavCta } from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";
import { PLAYGROUND, playgroundCategories, categoryId, mobileHeightVar, type PlaygroundItem } from "@/components/playground/registry";

// Same compact chrome as book-page.tsx / about-page.tsx; the current-page
// highlight rides on aria-current (.sg-navlink[aria-current] in marked.css).
function Nav() {
  return (
    <header className="mk-topbar">
      <div className="sg-wrap mk-topbar-inner">
        <Link href="/" className="mk-nav-logo" style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 700, letterSpacing: "-0.03em" }}>
          <MarkLogo size={22} color={C.text} accent={C.accent} />
          <span>
            {MD.brand}
            <span style={{ color: C.accent }}>.</span>
          </span>
        </Link>
        <nav className="sg-nav-links">
          {MD.nav.map((n) => (
            <Link key={n} className="sg-navlink" href={navHref(n)} {...(n === "Playground" ? { "aria-current": "page" as const } : {})}>
              {n}
            </Link>
          ))}
        </nav>
        <div className="mk-nav-right">
          <NavCta />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

function ComponentIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5l4 4-4 4-4-4 4-4zM6.5 8l4 4-4 4-4-4 4-4zM17.5 8l4 4-4 4-4-4 4-4zM12 13.5l4 4-4 4-4-4 4-4z" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6.5A1.5 1.5 0 014.5 5h4.6l2 2.2h8.4A1.5 1.5 0 0121 8.7v9.8a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18.5v-12z" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}

function Section({ item }: { item: PlaygroundItem }) {
  const { Component } = item;
  return (
    <section className="pg-item" id={item.slug} aria-labelledby={`${item.slug}-title`}>
      <div className="pg-item-head">
        <div>
          <h2 className="pg-item-title" id={`${item.slug}-title`}>
            {item.title}
          </h2>
          <p className="pg-item-desc">{item.desc}</p>
          <div className="pg-item-tags">
            <span className="pg-tag">
              <ComponentIcon />
              Component
            </span>
            <span className="pg-tag">
              <FolderIcon />
              {item.category}
            </span>
          </div>
        </div>
        <Link className="sg-btn sg-btn--g pg-full-btn" href={`/playground/${item.slug}`}>
          <ExpandIcon />
          Full screen
        </Link>
      </div>
      <div className="pg-frame" style={{ height: item.previewHeight ?? 640, ...mobileHeightVar(item) }}>
        <Component />
      </div>
    </section>
  );
}

export default function PlaygroundPage() {
  const categories = playgroundCategories();
  return (
    <div className="sg">
      <Nav />
      {/* Everything between the bar and the footer renders at 80% (see
          .pg-zoom in marked.css); the bar and footer stay site-standard. */}
      <main className="pg-zoom">
      <section className="sg-wrap pg-hero">
        <h2 className="pg-eyebrow">PLAYGROUND</h2>
        <h1 className="sg-h2 pg-h1">Website components, live.</h1>
        <p className="pg-sub">Interactive building blocks from our builds. Try each one in place, or open it full screen.</p>
        {categories.length > 0 && (
          <nav className="pg-chips" aria-label="Categories">
            {categories.map((c) => (
              <a key={c} className="pg-chip" href={`#${categoryId(c)}`}>
                {c}
              </a>
            ))}
          </nav>
        )}
      </section>

      <div className="sg-wrap pg-list">
        {PLAYGROUND.length === 0 ? (
          <div className="pg-empty">
            <p className="pg-empty-title">No components yet.</p>
            <p className="pg-empty-sub">New components will appear here as they&apos;re added.</p>
          </div>
        ) : (
          categories.map((c) => (
            <div key={c} id={categoryId(c)} className="pg-cat">
              {PLAYGROUND.filter((p) => p.category === c).map((p) => (
                <Section key={p.slug} item={p} />
              ))}
            </div>
          ))
        )}
      </div>
      </main>
      <SiteFooter />
    </div>
  );
}
