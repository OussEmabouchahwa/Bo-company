# AGENTS.md — règles du projet BO Studio

Next.js 16 App Router, TypeScript strict, Tailwind v4 (`@theme` dans `app/globals.css`). `params` des pages sont des **Promises**.

## Design system
- Couleurs (tokens Tailwind) : `bg #08090B`, `ink #F5F4F0`, `lime #C5FF3D`, `mute #858585`. Une seule couleur d'accent : le lime, réservé aux actions et à 1–2 accents par écran.
- Polices : Unbounded (titres, `.display`), Inter Tight (texte), Cairo (arabe). Auto-hébergées via fontsource.
- Titres énormes, majuscules, interlignage serré. Hero : taille via `--hero-size` par langue/mobile dans `globals.css` — vérifier FR/ES/AR après tout changement de texte.
- Boutons : `.btn .btn-lime` / `.btn-ghost`. Labels : `.label`. Conteneur : `.wrap`.
- Les reset CSS vont dans `@layer base` (sinon ils écrasent les utilitaires Tailwind).

## Motion
- Révélations : attribut `data-reveal` / `data-split` (IntersectionObserver dans `Providers`). Transform + opacity uniquement.
- Scroll lisse : Lenis, branché sur le ticker GSAP. Transition de page : `TLink` (jamais `<a>`/`Link` direct pour la navigation interne).
- Toujours respecter `prefers-reduced-motion` (déjà géré : 3D figée, vidéos sans autoplay).
- 3D : `HeroCanvas` (chargement différé, fallback CSS, allégé et atténué sur mobile). Pas de HDR externe (environnement procédural).

## i18n
- Routes `/[locale]`, dictionnaires typés depuis `content/en.ts`. Toute nouvelle clé = l'ajouter dans les 4 langues.
- `ar` => `dir="rtl"` : utiliser propriétés logiques (`ms-`, `me-`, `text-start`) et tester `/ar`.

## Contenu
- Ne jamais inventer de métriques, témoignages ou logos clients. Les case studies ne reprennent que des faits réels du portfolio.
- Prix en euros dans `lib/pricing.ts`.

## Avant de livrer
`npm run typecheck && npm run build`, puis contrôle visuel à 1440 px et 390 px, en EN et AR au minimum.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
