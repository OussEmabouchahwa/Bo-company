/** Non-translated data for each case study (media, links, stack). Texts live in content/*.ts → cases[slug]. */
export type Media = { src: string; w: number; h: number; alt?: string };
export type CaseMeta = {
  slug: string;
  category: "ai" | "video" | "web" | "app";
  year: string;
  stack: string[];
  cover: Media;
  /** short muted loop used on cards */
  loop?: string;
  poster?: string;
  gallery: { type: "image" | "video"; src: string; poster?: string; ratio: "9/16" | "16/10" | "4/5" | "1/1" | "16/9"; caption?: string }[];
  links: { key: "live" | "github" | "demo"; href: string }[];
};

export const CASES: CaseMeta[] = [
  {
    slug: "doctor-assistant",
    category: "ai",
    year: "2026",
    stack: ["WhatsApp (demo)", "Derja · FR · AR", "Voice notes"],
    cover: { src: "/img/agents/book-patient.webp", w: 740, h: 1220 },
    loop: "/media/agents/doctor.mp4",
    poster: "/media/agents/doctor.jpg",
    gallery: [
      { type: "image", src: "/img/agents/book-patient.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/book-doctor.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/remind-patient.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/remind-doctor.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/orders-doctor.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/orders-agenda.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/urgent-patient.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/urgent-doctor.webp", ratio: "9/16" },
    ],
    links: [],
  },
  {
    slug: "bakery-assistant",
    category: "ai",
    year: "2026",
    stack: ["WhatsApp (demo)", "Google Sheets", "ES"],
    cover: { src: "/media/agents/bakery.jpg", w: 1280, h: 720 },
    loop: "/media/agents/bakery.mp4",
    poster: "/media/agents/bakery.jpg",
    gallery: [],
    links: [],
  },
  {
    slug: "celeste",
    category: "video",
    year: "2026",
    stack: ["Premiere Pro", "AI images"],
    cover: { src: "/media/v/celeste-09.jpg", w: 540, h: 960 },
    loop: "/media/v/celeste-09.mp4",
    poster: "/media/v/celeste-09.jpg",
    gallery: [
      { type: "video", src: "/media/v/celeste-08.mp4", poster: "/media/v/celeste-08.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-07.mp4", poster: "/media/v/celeste-07.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-09.mp4", poster: "/media/v/celeste-09.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-02.mp4", poster: "/media/v/celeste-02.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-01.mp4", poster: "/media/v/celeste-01.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-03.mp4", poster: "/media/v/celeste-03.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-04.mp4", poster: "/media/v/celeste-04.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-05.mp4", poster: "/media/v/celeste-05.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/celeste-06.mp4", poster: "/media/v/celeste-06.jpg", ratio: "9/16" },
    ],
    links: [],
  },
  {
    slug: "celeste-store",
    category: "web",
    year: "2026",
    stack: ["Astro", "TypeScript", "WhatsApp"],
    cover: { src: "/img/celeste-store.jpg", w: 1600, h: 1000 },
    gallery: [
      { type: "image", src: "/img/celeste-store-packs.jpg", ratio: "16/10" },
      { type: "image", src: "/img/celeste-store-m.jpg", ratio: "9/16" },
    ],
    links: [{ key: "live", href: "https://celeste-pro.tn/" }],
  },
  {
    slug: "celeste-agents",
    category: "ai",
    year: "2026",
    stack: ["Claude", "WhatsApp · Instagram · Facebook", "TypeScript"],
    cover: { src: "/media/agents/celeste.jpg", w: 1280, h: 720 },
    loop: "/media/agents/celeste.mp4",
    poster: "/media/agents/celeste.jpg",
    gallery: [
      { type: "image", src: "/img/agents/celeste-comment.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/celeste-photo.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/celeste-owner.webp", ratio: "9/16" },
      { type: "image", src: "/img/agents/celeste-dash.webp", ratio: "9/16" },
    ],
    links: [],
  },
  {
    slug: "tartas-lucy",
    category: "video",
    year: "2026",
    stack: ["Motion", "Cut-out", "ES"],
    cover: { src: "/media/v/tartas-lucy.jpg", w: 540, h: 960 },
    loop: "/media/v/tartas-lucy.mp4",
    poster: "/media/v/tartas-lucy.jpg",
    gallery: [],
    links: [],
  },
  {
    slug: "gmail-assistant",
    category: "ai",
    year: "2026",
    stack: ["Google Apps Script", "Gemini", "Telegram", "Derja"],
    cover: { src: "/img/gmail-ai-assistant.jpg", w: 1600, h: 1000 },
    loop: "/media/agents/gmail.mp4",
    poster: "/media/agents/gmail.jpg",
    gallery: [
      { type: "image", src: "/img/gmail-ai-assistant.jpg", ratio: "16/10" },
      { type: "image", src: "/img/agents/gmail-digest.webp", ratio: "9/16" },
    ],
    links: [{ key: "github", href: "https://github.com/OussEmabouchahwa/Gmail-AI-Assistant" }],
  },
  {
    slug: "route-insolite",
    category: "video",
    year: "2025–2026",
    stack: ["Premiere Pro", "After Effects", "Photoshop"],
    cover: { src: "/media/v/reel-05.jpg", w: 540, h: 960 },
    loop: "/media/v/reel-05.mp4",
    poster: "/media/v/reel-05.jpg",
    gallery: [
      { type: "video", src: "/media/v/reel-05.mp4", poster: "/media/v/reel-05.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/reel-06.mp4", poster: "/media/v/reel-06.jpg", ratio: "9/16" },
      { type: "image", src: "/img/poster-08.jpg", ratio: "4/5" },
      { type: "image", src: "/img/poster-05.jpg", ratio: "4/5" },
      { type: "image", src: "/img/poster-06.jpg", ratio: "4/5" },
      { type: "image", src: "/img/promo.jpg", ratio: "9/16" },
    ],
    links: [],
  },
  {
    slug: "decoration-djerba",
    category: "video",
    year: "2026",
    stack: ["Premiere Pro", "After Effects"],
    cover: { src: "/media/v/reel-03.jpg", w: 540, h: 960 },
    loop: "/media/v/reel-03.mp4",
    poster: "/media/v/reel-03.jpg",
    gallery: [
      { type: "video", src: "/media/v/reel-03.mp4", poster: "/media/v/reel-03.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/reel-04.mp4", poster: "/media/v/reel-04.jpg", ratio: "9/16" },
    ],
    links: [],
  },
  {
    slug: "podcast-clips",
    category: "video",
    year: "2026",
    stack: ["Premiere Pro", "After Effects", "Arabic captions"],
    cover: { src: "/media/v/reel-01.jpg", w: 540, h: 960 },
    loop: "/media/v/reel-01.mp4",
    poster: "/media/v/reel-01.jpg",
    gallery: [
      { type: "video", src: "/media/v/reel-01.mp4", poster: "/media/v/reel-01.jpg", ratio: "9/16" },
      { type: "video", src: "/media/v/reel-02.mp4", poster: "/media/v/reel-02.jpg", ratio: "9/16" },
    ],
    links: [],
  },
  {
    slug: "marlow-reed",
    category: "web",
    year: "2026",
    stack: ["React", "Vercel", "E-commerce"],
    cover: { src: "/img/site-01.jpg", w: 1600, h: 776 },
    gallery: [
      { type: "image", src: "/img/site-01.jpg", ratio: "16/10" },
      { type: "image", src: "/img/site-01-m.jpg", ratio: "9/16" },
    ],
    links: [{ key: "live", href: "https://e-comerce-ten-rust.vercel.app" }],
  },
  {
    slug: "nizam",
    category: "app",
    year: "2026",
    stack: ["Flutter", "Riverpod", "Offline-first", "34 tests"],
    cover: { src: "/img/hero-app.jpg", w: 1600, h: 1000 },
    gallery: [
      { type: "image", src: "/img/hero-app.jpg", ratio: "16/10" },
      { type: "image", src: "/img/hero-app-m.jpg", ratio: "16/10" },
    ],
    links: [{ key: "github", href: "https://github.com/OussEmabouchahwa/life-app" }],
  },
];

export const caseBySlug = (slug: string) => CASES.find((c) => c.slug === slug);

export const ALSO_BUILT = [
  { id: "weather", img: "/img/weather-bot.jpg", href: "https://github.com/OussEmabouchahwa/weather_bot.py" },
  { id: "masrouf", img: "/img/site-03.jpg", href: "https://github.com/OussEmabouchahwa/Expense-Tracker-Web-Application" },
  { id: "edupulse", img: "/img/site-02.jpg", href: "https://github.com/OussEmabouchahwa/eduplus" },
  { id: "kit", img: "/img/antigravity-kit-builder.jpg", href: "https://github.com/OussEmabouchahwa/Antigravity-Kit-Builder" },
  { id: "lampe", img: "/img/lampe-online.jpg", href: "https://github.com/OussEmabouchahwa/e-commerce-LampeOnline-" },
] as const;

export const POSTERS = [
  "/img/poster-01.jpg",
  "/img/poster-02.jpg",
  "/img/poster-03.jpg",
  "/img/poster-08.jpg",
  "/img/poster-05.jpg",
  "/img/poster-06.jpg",
];
