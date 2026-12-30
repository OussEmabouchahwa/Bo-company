# AGENTS.md — règles du projet BO Studio

Next.js 16 App Router, TypeScript strict, Tailwind v4 (`@theme` dans `app/globals.css`). `params` des pages sont des **Promises**.

## Design system
- Couleurs (tokens Tailwind) : `bg #08090B`, `ink #F5F4F0`, `lime #C5FF3D`, `mute #858585`. Une seule couleur d'accent : le lime, réservé aux actions et à 1–2 accents par écran.
- Polices : Unbounded (titres, `.display`), Inter Tight (texte), Cairo (arabe). Auto-hébergées : les deux premières dans `lib/fonts.ts` (chargées en priorité, avec une police de remplacement de même largeur dans `globals.css`), Cairo via fontsource.
- Titres énormes, majuscules, interlignage serré. Hero : taille via `--hero-size` par langue/mobile dans `globals.css` — vérifier FR/ES/AR après tout changement de texte.
- Boutons : `.btn .btn-lime` / `.btn-ghost`. Labels : `.label`. Conteneur : `.wrap`.
- Les reset CSS vont dans `@layer base` (sinon ils écrasent les utilitaires Tailwind).

## Motion
- Révélations : attribut `data-reveal` / `data-split` (IntersectionObserver dans `Providers`). Transform + opacity uniquement.
- Scroll lisse : Lenis, branché sur le ticker GSAP. Transition de page : `TLink` (jamais `<a>`/`Link` direct pour la navigation interne).
- Images et vidéos sous la ligne de flottaison : rien ne se charge avant d'approcher de l'écran, `poster` compris (`AutoVideo`).
- Toujours respecter `prefers-reduced-motion` (déjà géré : 3D figée, vidéos sans autoplay).
- 3D : `HeroCanvas` (chargement différé, fallback CSS). Sur téléphone, une image du même objet (`public/img/hero-still.webp`) : la scène y bloquait la page 2 secondes. Pas de HDR externe (environnement procédural).

## i18n
- Routes `/[locale]`, dictionnaires typés depuis `content/en.ts`. Toute nouvelle clé = l'ajouter dans les 4 langues.
- `ar` => `dir="rtl"` : utiliser propriétés logiques (`ms-`, `me-`, `text-start`) et tester `/ar`.

## Admin (`/admin`)
- Outil privé du propriétaire, en français seulement (pas de dictionnaire) et avec les mêmes couleurs et polices que le site. Pas de Lenis, de curseur ni de rideau : ici on utilise `Link`, pas `TLink`.
- Toute lecture passe par `lib/admin/data.ts` et toute écriture par `guarded()` dans `lib/admin/actions.ts` : les deux vérifient la session. Ne jamais lire la base depuis une page ou un composant.
- Tout ce qui vient d'un formulaire passe par `lib/admin/parse.ts`. Argent en centimes, jours en `AAAA-MM-JJ`, fuseau Africa/Tunis.
- Services, formules et prix viennent de `lib/admin/offers.ts`, qui lit `lib/pricing.ts` et `content/fr.ts`.
- Décor : un projecteur lime (`.spot`, un angle par section) derrière des panneaux de verre (`.glass`). Le faisceau laisse le coin en haut à gauche sombre, où sont les titres. Une fenêtre sort de son bouton avec `morph()`. Pas d'autre couleur de lumière.
- Une surface avec `backdrop-filter` ne contient jamais une fenêtre qui en a un aussi : le verre est un calque à part (voir `Topbar.tsx`).
- Un formulaire qui modifie une fiche a une `key` faite de ses valeurs. Une action réversible passe par `undo`.
- Les devis (`/devis/[token]`) sont lus par les clients : textes dans `content/*.ts → quote`, 4 langues, et `/ar` à vérifier.
- Un retard s'affiche en blanc avec une icône et le mot, pas en rouge : le lime reste la seule couleur.
- Après un changement : `npm test`, puis `npm run demo` pour regarder. Ne jamais mettre de vraies données dans la démo.

## GitHub Pages
- `main` est publié en fichiers statiques sur https://oussemabouchahwa.github.io/Bo-company/ par `.github/workflows/pages.yml`, sans `/admin`, `/devis` ni `/api`.
- Le site y vit dans un dossier : un chemin vers `public/` écrit à la main passe par `BASE` (`lib/site.ts`). `next/image`, `TLink` et `AutoVideo` le font déjà.
- Ce qui demande un serveur est coupé par `STATIC`. Un nouveau dossier de `app/` qui en a besoin s'ajoute à la ligne `rm -rf` du workflow.

## Contenu
- Ne jamais inventer de métriques, témoignages ou logos clients. Les case studies ne reprennent que des faits réels du portfolio.
- Prix en euros dans `lib/pricing.ts`.

## Avant de livrer
`npm run typecheck && npm test && npm run build`, puis contrôle visuel à 1440 px et 390 px, en EN et AR au minimum.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
