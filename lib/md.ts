// Content model for Marked Digital — ported from the Claude Design handoff (shared.jsx).

export const MD = {
  brand: "Marked",
  brandFull: "Marked Digital",
  // Rendered in this order by every desktop nav and the mobile drawer.
  nav: ["Services", "Work", "Approach", "Stack", "About", "Playground"],
  cta: "Book a strategy call",
  // Every "Book a strategy call" button across the site points here — the
  // booking page, which embeds the Google Calendar appointment scheduler.
  ctaHref: "/book",

  hero: {
    h1: ["Make your mark", "in any market."],
    sub: "Marked Digital is the growth partner for e-commerce brands going global. International expansion, AI-run advertising, and conversion-built sites, operated as one compounding system.",
  },

  metrics: [
    { prefix: "+", value: 312, suffix: "%", label: "avg. ROAS lift" },
    { value: 47, suffix: "", label: "markets launched" },
    { prefix: "$", value: 1.4, suffix: "B", decimals: 1, label: "revenue generated" },
    { value: 13, suffix: "", label: "years in ecommerce" },
  ],

  // Rotated one at a time by the hero's "Now launching in …" line
  // (home-signal.tsx), 2.4s each. Countries, not cities — the offer is market
  // entry, and a city reads like a field office. Two constraints on anything
  // added here: the name stays short enough that the line doesn't wrap on a
  // 360px phone (≤14 characters), and it reads correctly straight after
  // "in" — hence "the UAE" rather than "United Arab Emirates", which is both
  // too long and ungrammatical there. Ordered to move between regions rather
  // than run through Europe in a block, so consecutive swaps look deliberate.
  markets: [
    "United States",
    "Germany",
    "Japan",
    "United Kingdom",
    "Brazil",
    "Australia",
    "France",
    "China",
    "Canada",
    "Netherlands",
    "South Korea",
    "Mexico",
    "Spain",
    "Singapore",
    "Sweden",
    "India",
    "Italy",
    "the UAE",
    "Poland",
    "New Zealand",
    "Saudi Arabia",
  ],

  marketData: [
    { city: "Berlin", country: "Germany", region: "EU", opp: 4.2, weeks: 6 },
    { city: "London", country: "United Kingdom", region: "EU", opp: 4.6, weeks: 5 },
    { city: "Tokyo", country: "Japan", region: "APAC", opp: 5.1, weeks: 9 },
    { city: "Singapore", country: "Singapore", region: "APAC", opp: 2.9, weeks: 6 },
    { city: "Seoul", country: "South Korea", region: "APAC", opp: 3.6, weeks: 8 },
    { city: "Sydney", country: "Australia", region: "APAC", opp: 3.1, weeks: 6 },
    { city: "Dubai", country: "UAE", region: "MENA", opp: 3.4, weeks: 7 },
    { city: "São Paulo", country: "Brazil", region: "LATAM", opp: 3.8, weeks: 8 },
    { city: "Mexico City", country: "Mexico", region: "LATAM", opp: 2.7, weeks: 7 },
  ],

  // Synced word for word with the finalized Instagram "What we do" carousel —
  // someone arriving from the carousel should hear the same voice here. Keys
  // are React-internal only (verified: no DOM ids or anchors ride on them).
  services: [
    {
      key: "intl",
      n: "01",
      title: "International Ecommerce Expansion",
      tag: "Your customers stopped caring about borders. Your checkout should too.",
      desc: "We take proven brands into new markets, handling the strategy, storefronts, payments and logistics, so launching in Berlin or Bogotá feels as native as your home market.",
      bullets: ["Market prioritization & sizing", "Localized storefronts & checkout", "Cross-border logistics & tax", "Local paid + organic launch"],
      stat: ["47", "markets launched"],
    },
    {
      key: "ads",
      n: "02",
      title: "Digital Advertising & Paid Media",
      tag: "Ad budgets that behave like investments, not donations to Google.",
      desc: "Full-funnel paid across Meta, Google, TikTok, Amazon and retail media, engineered around incrementality, not vanity metrics, with creative tested at scale.",
      bullets: ["Full-funnel paid strategy", "Creative testing at scale", "Bidding & budget automation", "Incrementality measurement"],
      stat: ["+312%", "avg. ROAS lift"],
    },
    {
      key: "stack",
      n: "03",
      title: "Tech Stack Implementation",
      tag: "14 tools that don't talk to each other isn't a stack. It's a pile.",
      desc: "We audit what you're running, select the platforms that actually fit your catalog, margins and markets, then implement and integrate them end to end. One connected stack, sized for where you're going.",
      bullets: ["Stack audits & tool consolidation", "Platform & vendor selection", "Integration & data architecture", "AI pipeline development", "Implementation & migration"],
      stat: ["−38%", "avg. tool spend"],
    },
    {
      key: "web",
      n: "04",
      title: "Website Development",
      tag: "Your site loads before their doubt does.",
      desc: "Headless, composable commerce builds that load instantly and convert, engineered with CRO baked in from the first wireframe to the last A/B test.",
      bullets: ["Headless / composable builds", "Core Web Vitals & speed", "Conversion-rate optimization", "Multi-regional + localization", "Design systems & CMS"],
      stat: ["+34%", "avg. conversion lift"],
    },
    {
      key: "seo",
      n: "05",
      title: "SEO, AEO & Content",
      tag: "AI answers don't have a page 2. You're the answer or you're invisible.",
      desc: "We engineer visibility for both eras of search: rankings where people still Google, and presence inside ChatGPT, Perplexity and AI Overviews where they increasingly don't. Content, schema and authority built so answer engines know exactly who you are.",
      bullets: ["Technical & international SEO", "Visibility in ChatGPT, Perplexity & AI Overviews", "Entity & schema optimization", "Programmatic content engines", "Digital PR, links & AI citations"],
      stat: ["6.4×", "organic sessions"],
    },
  ],

  approach: [
    { n: "01", title: "Diagnose", body: "We audit your funnel, markets and data to find where growth is leaking, and where it could compound." },
    { n: "02", title: "Engineer", body: "We build media, AI, site and content as one connected system, instrumented end-to-end." },
    { n: "03", title: "Compound", body: "We optimize relentlessly, reinvesting every win so performance accelerates quarter over quarter." },
  ],

  ctaBand: {
    kicker: "Let's talk",
    title: ["Ready to put a mark", "on your market?"],
    sub: "Book a 30-minute strategy call. We'll map the fastest path to your next market. No decks, no fluff.",
  },

  footer: {
    // Items are plain labels until they have somewhere real to go — give one
    // an href and it renders as a live link (external ones open in a new
    // tab). See the Footer in home-signal.tsx.
    cols: [
      // Every service jumps to the "What we do" section on the homepage
      // (id="services" in home-signal.tsx).
      {
        h: "Services",
        items: [
          { label: "International expansion", href: "/#services" },
          { label: "Paid media", href: "/#services" },
          { label: "Tech stack", href: "/#services" },
          { label: "Web development", href: "/#services" },
          { label: "SEO, AEO & content", href: "/#services" },
        ],
      },
      {
        h: "Company",
        items: [
          { label: "Work", href: "/#work" },
          { label: "Approach", href: "/approach" },
          { label: "About", href: "/about" },
          // Contact goes straight to the booking page — the calendar is the
          // contact channel.
          { label: "Contact", href: "/book" },
        ],
      },
      {
        h: "Connect",
        items: [
          { label: "LinkedIn", href: "https://www.linkedin.com/company/markeddigital/" },
          { label: "Instagram", href: "https://www.instagram.com/marked__digital/" },
          // The org page — public repos, pinned work, the site's own source.
          { label: "GitHub", href: "https://github.com/marked-digital" },
        ],
      },
    ],
    address: "Toronto",
  },
};

// Nav destinations. "Approach", "Stack", "About" and "Playground" are real routes; the
// remaining nav items (Services, Work) are sections of the homepage, reached
// via hash anchors that match the section ids set in home-signal.tsx.
export function navHref(n: string): string {
  if (n === "Approach") return "/approach";
  if (n === "Stack") return "/stack";
  if (n === "About") return "/about";
  if (n === "Playground") return "/playground";
  return "/#" + n.toLowerCase();
}

// Signal palette — baked-in final theme from the design handoff.
export const C = {
  bg: "#0A0B0A",
  panel: "#0F110F",
  panel2: "#141614",
  text: "#F3F5F2",
  muted: "#8E948C",
  // The quietest text grey: 4.6:1 or better on every panel colour we use, so
  // small text still meets WCAG AA (4.5:1). Don't go darker for text.
  faint: "#7C827A",
  line: "rgba(255,255,255,0.085)",
  accent: "#1FA85F",
  accentHover: "#27BE6E",
  accentInk: "#04140C",
};

// Homepage "Selected work" — the scroll-stacked case-study cards. The first
// three are real engagements (Ontario Education Online, Roadpost, Casa Nina
// Flamingo), each linking to its case study. AscenteVMS is a client still
// onboarding, with no case study yet, and HALCYON is a placeholder: neither has
// an `href`, so neither card links anywhere. Give an entry an `href` once its
// case study ships and it links from the homepage and the About page.
//
// `bg` is the temporary card artwork — a CSS gradient in the Signal palette
// standing in for 1920×1080 case photography. When real photos land, replace it
// with the image (the 0.3 dark shade layer already sits above it in the DOM).
export type WorkItem = {
  title: string;
  // The client's sector, set as a small accent eyebrow under the card title.
  industry: string;
  tags: string[];
  metric: string;
  /** The case study's route. Leave it out for a card with no case study yet:
   *  it then links nowhere, on the homepage or the About page, and stays off
   *  the About proof list. */
  href?: string;
  /** The card's photo, drawn by components/work-photo.tsx under a dark vignette
   *  whose two stops are its opacity behind the copy and at the edges. */
  photo: { src: string; vignette: [number, number]; position?: string };
};

export const WORK: WorkItem[] = [
  {
    // Real engagement. The badges open with the move in the case study's H1,
    // then name the work being done: Google, Meta, Reddit and ChatGPT ads, the
    // Shopify store, Klaviyo email and AI search. Keep them this short: with
    // longer names the row wraps on laptops and crowds the card at 320px.
    title: "ONTARIO EDUCATION ONLINE",
    industry: "Online Educational Services",
    tags: ["First search → enrolment", "Paid search + social", "Shopify builds", "Klaviyo email", "AI search"],
    // Must match OEO.headlineStat / OEO.results.items[0] in lib/oeo.ts.
    metric: "+1,474% revenue",
    href: "/work/ontario-education-online",
    // Photo under a dark vignette, 0.77 behind the copy and 0.5 at the edges:
    // lighter than Casa Nina's because this photo is darker to begin with. With
    // the card's 0.3 shade on top, white text holds at least 11:1 and the green
    // label and metric at least 5:1. Positioned at 70% so the subject stays in
    // frame on narrow, portrait cards.
    photo: { src: "/work/ontario-education-online/card.webp", vignette: [0.77, 0.5], position: "70% center" },
  },
  {
    // Real results, led by our own team — badges mirror the case study hero:
    // the channel span, the marketplace work, and the global replatform from
    // its SERVICES line.
    title: "ROADPOST",
    industry: "Satellite Communications",
    tags: ["Web + marketplace", "Amazon growth", "Global replatform"],
    // Must match ROADPOST.headlineStat / ROADPOST.results.items[0] in
    // lib/roadpost.ts.
    metric: "$20.9M revenue",
    href: "/work/roadpost",
    // Earth at night from orbit, under a dark vignette: 0.66 behind the copy,
    // 0.42 at the edges, lighter than Casa Nina's because this photo is dark
    // behind the copy already. With the card's 0.3 shade on top, white text
    // holds at least 11:1 and the green label and metric at least 5:1.
    // Positioned at 70% so narrow, portrait cards show the lit coastline
    // rather than open sea.
    photo: { src: "/work/roadpost/earth-at-night.jpg", vignette: [0.66, 0.42], position: "70% center" },
  },
  {
    // Real engagement. Badges mirror the case study hero: the move in its H1,
    // then the SERVICES line.
    title: "CASA NINA FLAMINGO",
    industry: "Vacation Rental",
    tags: ["Another listing → discovered", "Web build", "SEO, AEO and GEO", "Booking platform"],
    // Must match CASA_NINA.headlineStat / CASA_NINA.results.items[0] in
    // lib/casa-nina.ts.
    metric: "45 days to launch",
    href: "/work/casa-nina-flamingo",
    // The villa, from the hero of casaninaflamingo.com, under a dark vignette:
    // darkest behind the copy (0.82), lighter toward the edges (0.62) so the
    // photo still reads. With the card's own 0.3 shade on top, white text holds
    // at least 10:1 and the green label and metric at least 4.5:1 over the
    // brightest part of the photo. Retune both stops together if the photo
    // changes.
    photo: { src: "/work/casa-nina-flamingo/home-hero.jpg", vignette: [0.82, 0.62] },
  },
  {
    // Real client, still onboarding: no case study yet, so no href and the card
    // links nowhere. The status rides in the accent pill, where the other
    // cards carry their headline result.
    title: "AscenteVMS",
    industry: "B2B - SaaS",
    tags: ["Web Development", "Digital Presence", "Digital Advertising"],
    metric: "Status: On-boarding",
    // Photo under a dark vignette, 0.86 behind the copy and 0.66 at the edges:
    // with the card's 0.3 shade on top, white text holds at least 9:1 and the
    // green label and metric at least 4.9:1 over the bright laptop screen.
    // The photo is 1024×512, so it's soft on wide, high-density screens.
    photo: { src: "/work/ascentevms/card.jpg", vignette: [0.86, 0.66] },
  },
  {
    // Real client, website still being built: no case study yet, so no href and
    // the card links nowhere. The status rides in the accent pill, as it does
    // on AscenteVMS's card, until there's a result to put there.
    title: "R&R Renovations",
    industry: "General Contracting",
    tags: ["Brand refresh", "Website rebuild", "Local SEO + AEO"],
    metric: "Status: In progress",
    // Cedar backyard studio under a dark vignette, 0.82 behind the copy and
    // 0.62 at the edges, the same stops as Casa Nina's: both photos are bright
    // daylight shots with a pale sky. Retune both stops together if the photo
    // changes.
    photo: { src: "/work/rr-renovations/card.webp", vignette: [0.82, 0.62] },
  },
];

// The Stack page data — ported from stack-page.jsx.
export const STACK_CATS = [
  "AI & Automation",
  "Commerce",
  "ERP & Operations",
  "PIM & Syndication",
  "Payment Gateways",
  "Cloud & Infrastructure",
  "Data & Warehousing",
  "Development",
  "Design & Productivity",
  "Analytics & Tags",
  "Conversion Rate Optimization (CRO)",
  "Advertising",
  "Email & CRM",
  "Social Proof",
  "SEO & Content",
  "Content Management (CMS)",
  "Support",
];

export type StackTool = {
  name: string;
  cat: string;
  mono: string;
  color: string;
  role: string;
  why: string;
  icon?: string; // simple-icons slug (built-in vector logo)
  // Custom logo file slug. If `public/logos/<localLogo>.svg` exists it wins
  // over the simple-icons glyph; otherwise we fall back to icon, then mono.
  localLogo?: string;
};

export const STACK_TOOLS: StackTool[] = [
  { name: "Claude", cat: "AI & Automation", mono: "C", color: "#D97757", role: "LLM copilots", why: "Drafts ad creative, briefs, and on-site copy at scale.", icon: "claude" },
  { name: "Ada", cat: "AI & Automation", mono: "A", color: "#6B5BFF", role: "AI support", why: "Resolves customer questions automatically, around the clock.", icon: "ada" },
  { name: "OpenAI", cat: "AI & Automation", mono: "O", color: "#10A37F", role: "LLM models", why: "Embeddings and generation wired into our pipelines.", localLogo: "openai" },
  { name: "Zapier", cat: "AI & Automation", mono: "Z", color: "#FF4F00", role: "Workflow automation", why: "Connects the stack end-to-end without custom code.", icon: "zapier" },
  { name: "Make", cat: "AI & Automation", mono: "Mk", color: "#B16EFF", role: "Visual automation", why: "Complex multi-step workflows, built and shipped visually.", icon: "make" },
  { name: "n8n", cat: "AI & Automation", mono: "n8", color: "#EA4B71", role: "Self-hosted automation", why: "Custom AI and data workflows we host and version ourselves.", icon: "n8n" },
  { name: "Shopify", cat: "Commerce", mono: "S", color: "#95BF47", role: "DTC commerce", why: "Fast, conversion-built storefronts for growing brands.", icon: "shopify" },
  { name: "BigCommerce", cat: "Commerce", mono: "B", color: "#9BA7B4", role: "Enterprise commerce", why: "Headless, multi-market catalogs built to scale.", icon: "bigcommerce" },
  { name: "WooCommerce", cat: "Commerce", mono: "W", color: "#96588A", role: "WordPress commerce", why: "Flexible storefronts on the open web.", icon: "woocommerce" },
  { name: "Adobe Commerce", cat: "Commerce", mono: "AC", color: "#F26322", role: "B2B & B2C commerce", why: "Complex catalogs and multi-store setups at scale.", localLogo: "adobe-commerce" },
  { name: "Amazon Marketplace", cat: "Commerce", mono: "A", color: "#FF9900", role: "Marketplace", why: "Beachhead launches on the local marketplace in new markets.", localLogo: "amazon" },
  { name: "Walmart Marketplace", cat: "Commerce", mono: "W", color: "#0071CE", role: "Marketplace", why: "A second US marketplace to test once Amazon is running well.", localLogo: "walmart" },
  { name: "Salesforce Commerce Cloud", cat: "Commerce", mono: "CC", color: "#00A1E0", role: "Enterprise commerce", why: "Unified B2C and B2B commerce at enterprise scale.", localLogo: "salesforce-commerce" },
  { name: "SAP", cat: "ERP & Operations", mono: "SAP", color: "#0FAAFF", role: "Enterprise ERP", why: "Finance, supply chain, and operations on one enterprise backbone.", icon: "sap" },
  { name: "NetSuite", cat: "ERP & Operations", mono: "NS", color: "#1F74B7", role: "Cloud ERP", why: "Unified ERP, inventory, and financials for scaling merchants.", localLogo: "netsuite" },
  { name: "Microsoft Dynamics", cat: "ERP & Operations", mono: "MD", color: "#0B53CE", role: "ERP & CRM", why: "Connected operations and customer data across the business.", localLogo: "dynamics" },
  { name: "Sage", cat: "ERP & Operations", mono: "Sg", color: "#00D639", role: "Accounting & ERP", why: "Financial management and reporting as you expand.", icon: "sage" },
  { name: "Intuit", cat: "ERP & Operations", mono: "In", color: "#236CFF", role: "Accounting (QuickBooks)", why: "Bookkeeping and financials wired into the stack.", icon: "intuit" },
  { name: "Linnworks", cat: "ERP & Operations", mono: "Ln", color: "#F5821F", role: "Order management", why: "Centralizes multichannel orders and inventory in one place.", localLogo: "linnworks" },
  { name: "SellerCloud", cat: "ERP & Operations", mono: "SC", color: "#00AEEF", role: "Multichannel ops", why: "Listings, orders, and fulfillment synced across marketplaces.", localLogo: "sellercloud" },
  { name: "Avalara", cat: "ERP & Operations", mono: "Av", color: "#FF8200", role: "Tax compliance", why: "Automated sales tax and VAT across every market.", localLogo: "avalara" },
  { name: "Vertex", cat: "ERP & Operations", mono: "Vx", color: "#0091DA", role: "Tax automation", why: "Enterprise tax determination for cross-border sales.", localLogo: "vertex" },
  { name: "Akeneo", cat: "PIM & Syndication", mono: "Ak", color: "#9452BA", role: "Product information", why: "A single source of truth for product data across channels.", localLogo: "akeneo" },
  { name: "Salsify", cat: "PIM & Syndication", mono: "Sa", color: "#FF492C", role: "PXM & syndication", why: "Manages and distributes rich product content to retailers.", localLogo: "salsify" },
  { name: "Feedonomics", cat: "PIM & Syndication", mono: "Fe", color: "#00B5E2", role: "Feed management", why: "Optimizes product feeds for every marketplace and channel.", localLogo: "feedonomics" },
  { name: "Stripe", cat: "Payment Gateways", mono: "St", color: "#635BFF", role: "Payments & billing", why: "Global card processing and subscriptions out of the box.", icon: "stripe" },
  { name: "Adyen", cat: "Payment Gateways", mono: "Ad", color: "#0ABF53", role: "Global payments", why: "Unified processing across regions and payment methods.", icon: "adyen" },
  { name: "PayPal", cat: "Payment Gateways", mono: "PP", color: "#0070E0", role: "Wallet & checkout", why: "Trusted express checkout that lifts conversion.", icon: "paypal" },
  { name: "Airwallex", cat: "Payment Gateways", mono: "Aw", color: "#FF4438", role: "Cross-border payments", why: "Multi-currency accounts and FX for global expansion.", localLogo: "airwallex" },
  { name: "AWS", cat: "Cloud & Infrastructure", mono: "AWS", color: "#FF9900", role: "Cloud infra", why: "Scalable hosting, storage, and data pipelines.", localLogo: "aws" },
  { name: "Google Cloud", cat: "Cloud & Infrastructure", mono: "GC", color: "#4285F4", role: "Cloud & data", why: "BigQuery analytics and ML workloads.", icon: "googlecloud" },
  { name: "Microsoft Azure", cat: "Cloud & Infrastructure", mono: "Az", color: "#3AB6F0", role: "Enterprise cloud", why: "Secure cloud for enterprise integrations.", localLogo: "azure" },
  { name: "Vercel", cat: "Cloud & Infrastructure", mono: "▲", color: "#F3F5F2", role: "Edge hosting", why: "Instant global delivery for headless frontends.", icon: "vercel" },
  { name: "Cloudflare", cat: "Cloud & Infrastructure", mono: "CF", color: "#F38020", role: "CDN & security", why: "Global CDN, DNS, and DDoS protection at the edge.", icon: "cloudflare" },
  { name: "Google BigQuery", cat: "Data & Warehousing", mono: "BQ", color: "#669DF6", role: "Data warehouse", why: "Serverless analytics over all your marketing and sales data.", icon: "googlebigquery" },
  { name: "Amazon Redshift", cat: "Data & Warehousing", mono: "RS", color: "#8C4FFF", role: "Data warehouse", why: "Petabyte-scale warehousing for unified reporting.", localLogo: "redshift" },
  { name: "GitHub", cat: "Development", mono: "GH", color: "#F3F5F2", role: "Version control", why: "Source of truth and CI/CD for every build.", icon: "github" },
  { name: "Bitbucket", cat: "Development", mono: "B", color: "#2684FF", role: "Repos & pipelines", why: "Git workflows and automated deployments.", icon: "bitbucket" },
  { name: "Visual Studio Code", cat: "Development", mono: "VS", color: "#007ACC", role: "Code editor", why: "The editor our engineers build and ship in every day.", localLogo: "vscode" },
  { name: "Postman", cat: "Development", mono: "Pm", color: "#FF6C37", role: "API tooling", why: "Builds and tests the integrations that wire the stack together.", icon: "postman" },
  { name: "Docker", cat: "Development", mono: "Dk", color: "#2496ED", role: "Containers", why: "Reproducible environments from local to production.", icon: "docker" },
  { name: "Figma", cat: "Design & Productivity", mono: "Fg", color: "#F24E1E", role: "Design", why: "Where storefronts and campaigns are designed and reviewed.", icon: "figma" },
  { name: "Jira", cat: "Design & Productivity", mono: "Jr", color: "#0052CC", role: "Project tracking", why: "Plans and tracks every build across the team.", icon: "jira" },
  { name: "Confluence", cat: "Design & Productivity", mono: "Cf", color: "#2684FF", role: "Knowledge base", why: "Documentation and playbooks that keep delivery consistent.", icon: "confluence" },
  { name: "Airtable", cat: "Design & Productivity", mono: "At", color: "#18BFFF", role: "Ops database", why: "Flexible databases for content calendars and launch ops.", icon: "airtable" },
  { name: "Google Analytics", cat: "Analytics & Tags", mono: "GA", color: "#E8710A", role: "Behavioral analytics", why: "GA4 event tracking across the funnel.", icon: "googleanalytics" },
  { name: "Google Tag Manager", cat: "Analytics & Tags", mono: "GTM", color: "#8AB4F8", role: "Tag management", why: "Deploy tracking without touching code.", icon: "googletagmanager" },
  { name: "Microsoft Clarity", cat: "Analytics & Tags", mono: "Cl", color: "#0078D4", role: "Session analytics", why: "Heatmaps and session replays that reveal UX friction.", localLogo: "clarity" },
  { name: "Power BI", cat: "Analytics & Tags", mono: "PB", color: "#F2C811", role: "BI dashboards", why: "Executive dashboards that unify data across the stack.", localLogo: "powerbi" },
  { name: "Looker Studio", cat: "Analytics & Tags", mono: "LS", color: "#4285F4", role: "Reporting", why: "Shareable marketing and revenue dashboards.", localLogo: "looker-studio" },
  { name: "Tableau", cat: "Analytics & Tags", mono: "Tb", color: "#E97627", role: "Data visualization", why: "Deep-dive visual analysis for large datasets.", localLogo: "tableau" },
  { name: "Hotjar", cat: "Conversion Rate Optimization (CRO)", mono: "Hj", color: "#FF3C00", role: "Behavior insights", why: "Heatmaps and recordings that surface where users drop off.", icon: "hotjar" },
  { name: "Optimizely", cat: "Conversion Rate Optimization (CRO)", mono: "Op", color: "#0037FF", role: "Experimentation", why: "A/B and multivariate testing to lift conversion rates.", localLogo: "optimizely" },
  { name: "PageFly", cat: "Conversion Rate Optimization (CRO)", mono: "Pf", color: "#6E56CF", role: "Landing pages", why: "High-converting, no-code landing pages for storefronts.", localLogo: "pagefly" },
  { name: "VWO", cat: "Conversion Rate Optimization (CRO)", mono: "Vw", color: "#FF5C35", role: "Testing & personalization", why: "Experimentation and personalization to grow conversions.", localLogo: "vwo" },
  { name: "Google Ads", cat: "Advertising", mono: "Ads", color: "#FBBC04", role: "Search & PMax", why: "Intent capture across Search and Shopping.", icon: "googleads" },
  { name: "Meta Ads", cat: "Advertising", mono: "M", color: "#0866FF", role: "Paid social", why: "Full-funnel prospecting and retargeting.", icon: "meta" },
  { name: "TikTok Ads", cat: "Advertising", mono: "TT", color: "#25F4EE", role: "Short-form video", why: "Creator-style creative that stops the scroll and converts.", icon: "tiktok" },
  { name: "Amazon Ads", cat: "Advertising", mono: "AMZ", color: "#FF9900", role: "Retail media", why: "Sponsored placements where buyers are already shopping.", localLogo: "amazon-ads" },
  { name: "Microsoft Ads", cat: "Advertising", mono: "MS", color: "#00A4EF", role: "Search ads", why: "Bing intent capture at lower CPCs.", localLogo: "microsoft-ads" },
  { name: "Pinterest Ads", cat: "Advertising", mono: "P", color: "#E60023", role: "Discovery ads", why: "High-intent visual discovery for DTC brands.", icon: "pinterest" },
  { name: "Reddit Ads", cat: "Advertising", mono: "R", color: "#FF4500", role: "Community ads", why: "Reaches buyers mid-research, in the threads they already trust.", icon: "reddit" },
  { name: "LinkedIn Ads", cat: "Advertising", mono: "Li", color: "#0A66C2", role: "B2B ads", why: "Role and industry targeting for considered, longer-cycle purchases.", localLogo: "linkedin" },
  { name: "Klaviyo", cat: "Email & CRM", mono: "K", color: "#23856D", role: "Email & SMS", why: "Lifecycle flows that turn buyers into repeat customers.", localLogo: "klaviyo" },
  { name: "HubSpot", cat: "Email & CRM", mono: "H", color: "#FF7A59", role: "CRM & automation", why: "Pipeline, nurture, and attribution in one place.", icon: "hubspot" },
  { name: "Mailchimp", cat: "Email & CRM", mono: "MC", color: "#FFE01B", role: "Email marketing", why: "Fast campaigns and audience management for growing lists.", icon: "mailchimp" },
  { name: "Salesforce", cat: "Email & CRM", mono: "SF", color: "#00A1E0", role: "Enterprise CRM", why: "A single customer record across every market.", localLogo: "salesforce" },
  { name: "Marketo", cat: "Email & CRM", mono: "Mo", color: "#5C4C9F", role: "Marketing automation", why: "Lead nurture and scoring for longer B2B cycles.", localLogo: "marketo" },
  { name: "Yotpo", cat: "Social Proof", mono: "Yo", color: "#2B7DE9", role: "Reviews & UGC", why: "Collects reviews and ratings that boost on-site conversion.", localLogo: "yotpo" },
  { name: "Judge.me", cat: "Social Proof", mono: "Jm", color: "#2BB673", role: "Product reviews", why: "Lightweight review collection and rich snippets for SEO.", localLogo: "judgeme" },
  { name: "Bazaarvoice", cat: "Social Proof", mono: "Bv", color: "#1C75BC", role: "Ratings & reviews", why: "Syndicated reviews across retail and marketplace channels.", localLogo: "bazaarvoice" },
  { name: "Ahrefs", cat: "SEO & Content", mono: "Ah", color: "#054ADA", role: "SEO research", why: "Backlink and keyword intelligence in every language.", localLogo: "ahrefs" },
  { name: "Semrush", cat: "SEO & Content", mono: "SEM", color: "#FF642D", role: "Search intelligence", why: "Competitor and keyword research across markets.", icon: "semrush" },
  { name: "Screaming Frog", cat: "SEO & Content", mono: "ScF", color: "#8DC63F", role: "Technical SEO", why: "Site crawls that catch issues before Google does.", localLogo: "screaming-frog" },
  { name: "WordPress", cat: "SEO & Content", mono: "WP", color: "#72AEE6", role: "Content CMS", why: "Editorial publishing for programmatic content engines.", icon: "wordpress" },
  { name: "Moz", cat: "SEO & Content", mono: "Mz", color: "#00A2C7", role: "SEO toolset", why: "Domain authority and rank tracking across markets.", localLogo: "moz" },
  { name: "Google Lighthouse", cat: "SEO & Content", mono: "LH", color: "#F44B21", role: "Performance audits", why: "Core Web Vitals and SEO scoring on every build.", icon: "lighthouse" },
  { name: "Zendesk", cat: "Support", mono: "Z", color: "#49C5B1", role: "Support desk", why: "Unified customer support and ticketing.", icon: "zendesk" },
  { name: "Freshdesk", cat: "Support", mono: "Fd", color: "#25C16F", role: "Support desk", why: "Multichannel ticketing for fast-scaling support teams.", localLogo: "freshdesk" },
  { name: "Contentful", cat: "Content Management (CMS)", mono: "Co", color: "#2478CC", role: "Headless CMS", why: "API-first content delivered to any front end or market.", icon: "contentful" },
  { name: "Prismic", cat: "Content Management (CMS)", mono: "Pr", color: "#5163BA", role: "Headless CMS", why: "Slice-based content for fast, marketer-friendly pages.", icon: "prismic" },
  { name: "Drupal", cat: "Content Management (CMS)", mono: "Dr", color: "#0678BE", role: "Enterprise CMS", why: "Structured, multilingual content at enterprise scale.", icon: "drupal" },
  { name: "Adobe Experience Manager", cat: "Content Management (CMS)", mono: "AEM", color: "#FA0F00", role: "Enterprise DXP", why: "Content and assets across global, personalized experiences.", localLogo: "aem" },
  { name: "Sanity", cat: "Content Management (CMS)", mono: "Sn", color: "#F03E2F", role: "Headless CMS", why: "Real-time structured content with a customizable studio.", icon: "sanity" },
  { name: "Shogun", cat: "Content Management (CMS)", mono: "Sho", color: "#5C6AC4", role: "Page builder", why: "Visual landing-page building for commerce storefronts.", localLogo: "shogun" },
  { name: "ButterCMS", cat: "Content Management (CMS)", mono: "Bu", color: "#FCB320", role: "Headless CMS", why: "Blog and content APIs that drop into any stack.", localLogo: "buttercms" },
  { name: "Builder.io", cat: "Content Management (CMS)", mono: "Bi", color: "#7C3AED", role: "Visual CMS", why: "Drag-and-drop content on top of your codebase.", localLogo: "builder-io" },
];
