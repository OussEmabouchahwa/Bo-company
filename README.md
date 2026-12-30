# BO Studio — Official Website (`Bo-company`)

<p align="center">
  <strong>Creative &amp; Technology Studio — Video Production · AI Automation · Web &amp; Mobile Development</strong><br />
  Based in Sfax, Tunisia · Working worldwide · 4 Languages (<code>EN</code> / <code>FR</code> / <code>ES</code> / <code>AR</code> RTL)
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-08090B?style=for-the-badge&logo=nextdotjs&logoColor=C5FF3D" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-08090B?style=for-the-badge&logo=react&logoColor=C5FF3D" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-08090B?style=for-the-badge&logo=typescript&logoColor=C5FF3D" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-08090B?style=for-the-badge&logo=tailwindcss&logoColor=C5FF3D" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Three.js_%2F_R3F-r187-08090B?style=for-the-badge&logo=threedotjs&logoColor=C5FF3D" alt="Three.js" />
  <img src="https://img.shields.io/badge/GSAP_%2B_Lenis-Motion-08090B?style=for-the-badge&logo=greensock&logoColor=C5FF3D" alt="GSAP and Lenis" />
</p>

---

## Table of Contents

- [Overview](#overview)
- [Visual Preview & Screenshots](#visual-preview--screenshots)
- [Design System](#design-system)
- [Architecture & Workflows](#architecture--workflows)
  - [1. i18n Routing & Static Generation Workflow](#1-i18n-routing--static-generation-workflow)
  - [2. Motion, 3D & Page Transition Pipeline](#2-motion-3d--page-transition-pipeline)
  - [3. Pricing-to-Brief Conversion Flow](#3-pricing-to-brief-conversion-flow)
  - [4. AI Agent Architectures Featured on the Site](#4-ai-agent-architectures-featured-on-the-site)
- [Admin](#admin)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration & Content Map](#configuration--content-map)
- [Quality Verification](#quality-verification)
- [Deployment (Vercel) & Pre-Launch Checklist](#deployment-vercel--pre-launch-checklist)

---

## Overview

**BO Studio** is the official multilingual portfolio, service showcase, and interactive quote builder for **Oussema Bouchahwa** (Sfax, Tunisia), uniting four disciplines under one roof:

- **Video Production** — Short-form Reels, Arabic-captioned podcast clips, YouTube edits, and After Effects motion.
- **AI Systems & Automation** — WhatsApp front-desk assistants (Derja / French / Arabic), Gmail-to-Telegram Gemini digests, and n8n workflows.
- **Web & Mobile Development** — React / Next.js landing pages, business sites, e-commerce storefronts, and offline-first Flutter apps.
- **Creative Direction** — Event posters and campaign visuals aligned with video and web deliverables.

### Key Engineering Highlights

- **59 Pre-rendered Routes at Build Time** — 4 localized landing pages (`/en`, `/fr`, `/es`, `/ar`), 4 sample client dashboards, 48 case study pages (`12 projects × 4 locales`), `/robots.txt`, `/sitemap.xml`, branded 404, plus an `Accept-Language` root redirect (`/`).
- **Full RTL Support (`/ar`)** — Automatic `dir="rtl"`, dedicated `Cairo Variable` typography, logical CSS spacing (`ms-`, `me-`, `ps-`, `text-start`), RTL marquee keyframes, and word-level headline splitting so Arabic script ligatures never break.
- **Procedural 3D Hero (`HeroCanvas` / `HeroScene`)** — Idle-loaded React Three Fiber torus-knot with procedural `<Environment>` `<Lightformer>` studio lighting (zero external HDR downloads), scroll/pointer reactivity, a picture of the same object on phones (27 KB instead of a 264 KB scene), and a CSS radial glow fallback when WebGL is unavailable.
- **Quote Builder** — Selecting any service or package in `#pricing` or `#services` dispatches an interactive `bo:pick` event to `#contact`, updating the live euro estimate and generating a pre-filled WhatsApp or `mailto:` brief. The request is also kept for the admin; if that fails, the message still leaves.
- **Admin (`/admin`)** — Private back office with login: requests, clients, projects, payments and a delivery planning. See [Admin](#admin).

---

## Visual Preview & Screenshots

### Hero — English (`LTR`) & Arabic (`RTL`) at `1440×900`

| English (`/en`) | Arabic RTL (`/ar`) |
| :---: | :---: |
| ![BO Studio Hero EN](docs/screenshots/hero-desktop-en.jpg) | ![BO Studio Hero AR RTL](docs/screenshots/hero-desktop-ar.jpg) |

### Mobile Responsive (`390×844`) — `EN` & `AR`

| Mobile EN (`/en`) | Mobile AR (`/ar`) |
| :---: | :---: |
| ![BO Studio Mobile EN](docs/screenshots/hero-mobile-en.jpg) | ![BO Studio Mobile AR](docs/screenshots/hero-mobile-ar.jpg) |

### Core Sections & Case Study Detail (`1440×900`)

| AI Agents Showcase | Sticky Selected Work |
| :---: | :---: |
| ![AI Agents Section](docs/screenshots/agents-desktop.jpg) | ![Selected Work Section](docs/screenshots/work-desktop.jpg) |

| Transparent Pricing | Interactive Quote Builder |
| :---: | :---: |
| ![Pricing Section](docs/screenshots/pricing-desktop.jpg) | ![Quote Builder Section](docs/screenshots/builder-desktop.jpg) |

| Case Study Detail (`/en/work/doctor-assistant`) |
| :---: |
| ![Case Study Detail](docs/screenshots/case-study-desktop.jpg) |

---

## Design System

Defined via Tailwind CSS v4 `@theme` and custom CSS tokens in [`app/globals.css`](app/globals.css):

| Token | Value | Usage |
| --- | --- | --- |
| `--color-bg` | `#08090B` | Primary canvas background |
| `--color-panel` | `#101216` | Elevated cards and showcase sections |
| `--color-panel2` | `#16191E` | Secondary containers (quote summary bar) |
| `--color-ink` | `#F5F4F0` | Primary typography |
| `--color-lime` | `#C5FF3D` | Exclusive brand accent (CTAs, active pills, highlights) |
| `--color-mute` | `#858585` | Secondary metadata and helper copy |
| `--color-chrome` | `#CFD3D8` | Metallic gradient text highlight (`.chrome-text`) |

**Typography** (self-hosted via `@fontsource-variable/*`):
- **Display (`.display`)**: `Unbounded Variable` (EN/FR/ES) · `Cairo Variable` (AR)
- **Body**: `Inter Tight Variable` (EN/FR/ES) · `Cairo Variable` (AR)
- **Hero Sizing (`--hero-size`)**: Tuned per locale and mobile breakpoint in [`app/globals.css`](app/globals.css) so headlines stay above the fold across all 4 languages.

---

## Architecture & Workflows

### 1. i18n Routing & Static Generation Workflow

```mermaid
flowchart LR
    U[Visitor requests /] --> R[app/(root)/page.tsx]
    R -->|Reads Accept-Language header| D{Match en / fr / es / ar?}
    D -->|Match| L[Redirect to /locale]
    D -->|Fallback| EN[Redirect to /en]

    L --> LY[app/[locale]/layout.tsx]
    LY -->|Validates locale + dirOf| P[Providers + Nav + Footer + Cursor]
    P --> HM[app/[locale]/page.tsx]
    P --> CS[app/[locale]/work/[slug]/page.tsx]
```

- All 4 locale dictionaries (`content/en.ts`, `content/fr.ts`, `content/es.ts`, `content/ar.ts`) are strictly typed against `Dict = typeof en` in [`content/index.ts`](content/index.ts), ensuring build-time parity across every translated string.
- `generateStaticParams()` pre-renders all 4 homepages, 4 sample dashboards and 48 case study pages (`CASES × LOCALES`).

---

### 2. Motion, 3D & Page Transition Pipeline

```mermaid
flowchart TD
    Click[User clicks TLink] --> Check{Same page or reduced motion?}
    Check -->|Yes| Push[router.push directly]
    Check -->|No| CurtainIn[GSAP lime curtain slides in]
    CurtainIn --> NavPush[router.push target route]
    NavPush --> ScrollFix{Target has #hash?}
    ScrollFix -->|Yes| JumpHash[Lenis scrollTo hash target]
    ScrollFix -->|No| JumpTop[Reset scroll to top]
    JumpHash --> CurtainOut[GSAP curtain exits]
    JumpTop --> CurtainOut

    PageLoad[Page Mount] --> IO[IntersectionObserver reveals data-reveal / data-split]
    PageLoad --> Idle[requestIdleCallback checks WebGL]
    Idle -->|Supported| R3F[Lazy-load HeroScene R3F Canvas]
    Idle -->|Unsupported| Fallback[Keep CSS radial lime glow]
```

- **Reduced Motion**: `prefers-reduced-motion: reduce` disables Lenis smooth scroll, GSAP curtain wipes, letter-reveal transitions, custom cursor, and video autoplay, and pins the 3D scene to `frameloop="demand"`.
- **Media Loading**: `AutoVideo` defers loading `<video>` (`preload="none"`) until near the viewport via `IntersectionObserver`, and pauses off-screen. `MediaFrame` preserves natural aspect ratios (`9/16`, `16/10`, `4/5`) over a blurred backdrop so vertical reels and screenshots are never cropped or stretched.

---

### 3. Pricing-to-Brief Conversion Flow

```mermaid
sequenceDiagram
    actor Visitor
    participant Pricing as Pricing / Services
    participant Event as CustomEvent (bo:pick)
    participant Builder as Builder (#contact)
    participant ClientApp as WhatsApp / Mail App

    Visitor->>Pricing: Clicks a pricing row or Creative CTA
    Pricing->>Event: Dispatches { service, pkg }
    Pricing-->>Builder: Smooth-scrolls to #contact
    Event->>Builder: Pre-selects service & package radio
    Builder-->>Visitor: Updates live EUR starting price & delivery estimate
    Visitor->>Builder: Enters name + project brief
    Visitor->>ClientApp: Clicks "Send on WhatsApp" or "Send by email"
    Builder->>Builder: POST /api/leads (kept for /admin/demandes)
    Note over Builder,ClientApp: Opens pre-filled message, even when saving fails
```

---

### 4. AI Agent Architectures Featured on the Site

Three assistants and one team of agents are documented as interactive showcases and case studies:

1. **Doctor's Office WhatsApp Assistant (`doctor-assistant`, Demo)**
   ```mermaid
   flowchart LR
       Patient[Patient: Derja / FR / AR text or voice] --> Triage{Intent Detection}
       Triage -->|Booking / Reschedule| Agenda[Shared Calendar + Instant Doctor Alert]
       Triage -->|Day-before Reminder| Confirm[Yes/No Confirmation + Morning Digest]
       Triage -->|Medical Question| Escalate[Forward to Doctor — No Medical Advice]
       Triage -->|Emergency Symptoms| SOS[Instruct Patient: Call 190 + Immediate Doctor Alert]
       Doctor[Doctor Orders: text or voice] --> Agenda
   ```

2. **Pastry shop assistant (`bakery-assistant`, Demo)**: cake orders step by step, date check, owner approval.

   Live demos are standalone pages in `public/demo/` (`cabinet.html`, `pasteleria.html`). They run guided answers in the browser and send nothing. Dashboard sample data: `lib/saas.ts`; `getStats()` is the one function to replace when real accounts exist.

3. **Gmail AI Assistant (`gmail-assistant`, Open Source)**
   ```mermaid
   flowchart LR
       Inbox[Gmail Unread Threads] -->|Google Apps Script Read-Only| Gemini[Gemini Classification]
       Gemini -->|Untrusted input isolation| Priority[Urgent / High / Normal]
       Priority -->|Scheduled Digest & /today /search| Telegram[Telegram Bot in Tunisian Derja]
   ```

4. **Céleste agents (`celeste-agents`, client project)**: customer service, content, figures and ads on one server. The site only shows screens and a video made with sample data; the code lives in its own project.

---

## Admin

Private back office at `/admin`, in French, with the look of the site. Nothing links to it and search engines are told to ignore it.

| Page | What it does |
| --- | --- |
| Accueil | What needs you now, money received per month, delivery planning on a six-week timeline |
| Everywhere | Search in everything (`Ctrl K`), live notifications, create from any page, undo after a payment or a change of stage |
| Demandes | Requests from the site form or added by hand: steps, note, answer on WhatsApp or by e-mail, one press to make a project |
| Devis | Quotes in the 4 languages, sent as a private link: the client reads it on a phone, accepts in one press or prints it |
| Projets | Board with four stages (drag or press), a checklist of the work, payments created 50 / 50 or monthly, ready messages in the language of the client |
| Clients | Contact, projects, paid and owed |
| Paiements | To receive, late, received, WhatsApp reminder, Excel file |
| Chiffres | From request to project, income per service, best clients, languages, over 30 days, 90 days or 12 months |
| Réglages | Name, e-mail, password, goal of the month, signed-in devices, Excel files |

| Accueil (sample data) | Projets (sample data) |
| :---: | :---: |
| ![Admin home](docs/screenshots/admin-desktop.jpg) | ![Admin projects](docs/screenshots/admin-projects-desktop.jpg) |

**See it with made-up data** (`data/demo.db`, erased at each start; the account is in [`.env.demo`](.env.demo)):

```bash
npm run demo          # http://localhost:3300/admin
```

**Use it for real.** The first command asks for your name, e-mail and password. Run it again with the same e-mail if you forget the password.

```bash
npm run admin:create
npm run dev           # http://localhost:3000/admin
```

**Where the data is.** On your computer: `data/bo.db`, never sent to GitHub. Copy that file to keep a backup. Online: a [Turso](https://vercel.com/marketplace/tursocloud/database) database, because Vercel erases its disk. In the Vercel project open **Storage**, add **Turso** and redeploy: it fills in `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. Copy both to `.env.local`, then run `npm run admin:create` once to make the account online.

**Security.** Passwords are hashed with scrypt, sessions last 30 days and can be closed from the settings, five wrong passwords block an address for 15 minutes, and every query and action checks the session by itself. The public form is limited to 6 requests per 10 minutes and address. The link of a quote holds 128 random bits, opens only once the quote is sent, and is hidden from search engines and other sites.

The site form keeps a name, a contact and a message, and says so under the button in the 4 languages. Delete a request from its page when someone asks.

---

## Project Structure

```text
bo-studio-site/
├── app/
│   ├── admin/               # Private back office: login/, (panel)/ pages, export/ (Excel files)
│   ├── api/leads/           # Receives the requests of the site form
│   ├── devis/[token]/       # Quote read and accepted by the client, in 4 languages
│   ├── (root)/              # Accept-Language locale detection & redirect
│   ├── [locale]/
│   │   ├── layout.tsx       # Fonts, JSON-LD, hreflang alternates, Providers
│   │   ├── page.tsx         # 10-section studio landing page
│   │   ├── dashboard/       # Example client dashboard (service picker, sample data)
│   │   └── work/[slug]/     # Dynamic SSG case study pages (12 slugs × 4 locales)
│   ├── globals.css          # Tailwind v4 @theme tokens, RTL rules, animations
│   ├── not-found.tsx        # Branded 404 page with locale switcher
│   ├── robots.ts            # Robots metadata route
│   └── sitemap.ts           # Multilingual sitemap generator
├── components/
│   ├── admin/               # Interface of the admin (ui.tsx: pieces, forms.tsx: what moves)
│   ├── About.tsx            # Bio, spoken languages, experience list
│   ├── Agents.tsx           # AI agent demo cards & trust principles
│   ├── AutoVideo.tsx        # Lazy IntersectionObserver looping video + sound toggle
│   ├── Builder.tsx          # Interactive quote estimator & WhatsApp/email generator
│   ├── Counter.tsx          # Viewport-triggered animated number counter
│   ├── Cursor.tsx           # Custom GSAP magnetic cursor (desktop fine pointer)
│   ├── Footer.tsx           # Links, socials, oversized chrome BO® mark
│   ├── Hero.tsx             # Above-the-fold hero with locale-tuned display headline
│   ├── HeroCanvas.tsx       # Idle WebGL detector + intersection pause wrapper
│   ├── HeroScene.tsx        # Three.js / R3F distorted chrome torus-knot
│   ├── Logo.tsx             # Inline BO SVG mark
│   ├── Magnetic.tsx         # GSAP elastic magnetic hover wrapper
│   ├── Marquee.tsx          # Bidirectional LTR/RTL infinite marquee
│   ├── MediaFrame.tsx       # Aspect-ratio preserving reel & screenshot frame
│   ├── Nav.tsx              # Hide-on-scroll header + full-screen mobile drawer
│   ├── Pricing.tsx          # 3-column euro pricing cards linked to Builder
│   ├── Process.tsx          # 4-step order workflow (Write → Quote → Build → Deliver)
│   ├── Providers.tsx        # Lenis + GSAP ScrollTrigger + reveal observer + curtain
│   ├── Services.tsx         # Interactive 4-craft accordion with live media preview
│   ├── Split.tsx            # Character (LTR) / word (RTL) masked headline reveal
│   ├── Stats.tsx            # Portfolio facts & RTL-safe number formatting
│   ├── TLink.tsx            # Route-transition-aware Next.js Link wrapper
│   └── Work.tsx             # Sticky case-study stack, posters marquee, Also Built grid
├── content/
│   ├── index.ts             # Locale dictionary resolver & Dict type export
│   ├── en.ts                # English source dictionary
│   ├── fr.ts                # French dictionary
│   ├── es.ts                # Spanish dictionary
│   └── ar.ts                # Arabic (RTL) dictionary
├── lib/
│   ├── admin/               # db, session, data (reads), actions (writes), agenda (rules), tests
│   ├── cases.ts             # Non-translated case study metadata, media & links
│   ├── pricing.ts           # Euro pricing tiers & locale currency formatter
│   ├── site.ts              # Contact info, demo URLs, locales, WhatsApp helper
│   └── utils.ts             # cx class helper, locale path helper, bo:pick dispatcher
├── scripts/                 # npm run admin:create and npm run demo
├── docs/screenshots/        # README desktop, mobile, and case-study captures
├── public/                  # Static images, posters, reels, agent demos, icons
├── AGENTS.md                # Project design & i18n engineering rules
├── next.config.ts           # Strict mode, AVIF/WebP image formats, three transpile
├── package.json             # Dependencies & scripts
└── tsconfig.json            # Strict TypeScript configuration
```

---

## Getting Started

**Prerequisites**: Node.js `22.18+` (the admin scripts are TypeScript files run by Node) and `npm`.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (http://localhost:3000)
npm run dev

# 3. Type-check, test and build for production
npm run typecheck
npm test
npm run build

# 4. Serve the production build locally
npm start
```

Visiting `http://localhost:3000` automatically redirects to `/en`, `/fr`, `/es`, or `/ar` based on your browser's `Accept-Language` header.

---

## Configuration & Content Map

| What to update | File | Notes |
| --- | --- | --- |
| Brand email, WhatsApp, LinkedIn, GitHub, Instagram, site URL | [`lib/site.ts`](lib/site.ts) | Update `SITE.url` or set `NEXT_PUBLIC_SITE_URL` |
| Live AI agent demo links | [`lib/site.ts`](lib/site.ts) | Empty string falls back to pre-filled WhatsApp inquiry |
| Service pricing & delivery tiers | [`lib/pricing.ts`](lib/pricing.ts) | All amounts in EUR (`formatEuro` handles `ar-u-nu-latn`) |
| Case studies, stacks, galleries & `ALSO_BUILT` | [`lib/cases.ts`](lib/cases.ts) | Matching copy lives in `content/*.ts → cases[slug]` |
| Database address of the admin | `.env.local` | See [`.env.example`](.env.example); empty means a local file |
| Localized copy | [`content/en.ts`](content/en.ts), [`fr.ts`](content/fr.ts), [`es.ts`](content/es.ts), [`ar.ts`](content/ar.ts) | TypeScript enforces identical keys across all 4 locales |
| Colors, fonts & per-locale `--hero-size` | [`app/globals.css`](app/globals.css) | Base resets stay inside `@layer base` |
| 3D hero geometry & studio lighting | [`components/HeroScene.tsx`](components/HeroScene.tsx) | Procedural `<Lightformer>` environment (no external HDR) |

---

## Quality Verification

Verified after the latest edits across **EN / FR / ES / AR** at **`1440×900`** and **`390×844`**:

- `npm run typecheck` (`tsc --noEmit`) — passes with 0 errors.
- `npm run build` (`next build`) — compiles cleanly and generates all 59 static/metadata routes.
- Playwright browser checks across landing pages, all 12 case study routes, and `/404`:
  - `0` horizontal overflow (`scrollWidth <= innerWidth`) on desktop and mobile in LTR and RTL;
  - `0` broken images and `0` console/page errors;
  - Mobile drawer open/close (`Close` / `إغلاق` button & `Escape` key), `Pricing` → `Builder` pre-selection, hash anchor transitions, and RTL marquee direction verified.

---

## Deployment (Vercel) & Pre-Launch Checklist

**Online now, the public site only:** <https://oussemabouchahwa.github.io/Bo-company/>. Every push on `main` runs [`pages.yml`](.github/workflows/pages.yml), which builds the site as plain files and puts them on the `gh-pages` branch. GitHub Pages has no server, so `/admin`, `/devis` and `/api/leads` are not there: requests leave by WhatsApp or e-mail and are not kept.

For the whole site, admin included:

1. Push the repository to GitHub (`OussEmabouchahwa/Bo-company`) and import it on **Vercel** (Next.js is auto-detected; no mandatory env vars are required to build).
2. Set `NEXT_PUBLIC_SITE_URL=https://your-domain.com` in Vercel Project Settings for accurate `sitemap.xml`, `robots.txt`, canonical links, and Open Graph metadata.
3. For the admin: **Storage → Turso**, redeploy, then `npm run admin:create` (see [Admin](#admin)). Without it the site works, `/admin` says the database is missing and requests only leave by WhatsApp or e-mail.
4. Attach your custom domain in **Vercel → Settings → Domains**.

**Pre-launch items tracked in the codebase:**
- Add the active Instagram handle in [`lib/site.ts`](lib/site.ts) (`instagram`).
- Populate `DEMO_LINKS` in [`lib/site.ts`](lib/site.ts) once hosted live demos are online.
- Replace slideshow previews in `public/media/agents/*.mp4` with live screen recordings.
- Perform a final native review of the **ES** and **AR** copy in [`content/es.ts`](content/es.ts) and [`content/ar.ts`](content/ar.ts).
