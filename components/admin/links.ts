import type { Task } from "@/lib/admin/agenda";
import type { IconName } from "./ui";

export type NavLink = { href: string; label: string; icon: IconName };

const HOME: NavLink = { href: "/admin", label: "Accueil", icon: "home" };
const LEADS: NavLink = { href: "/admin/demandes", label: "Demandes", icon: "inbox" };
const QUOTES: NavLink = { href: "/admin/devis", label: "Devis", icon: "doc" };
const PROJECTS: NavLink = { href: "/admin/projets", label: "Projets", icon: "board" };
const CLIENTS: NavLink = { href: "/admin/clients", label: "Clients", icon: "people" };
const PAYMENTS: NavLink = { href: "/admin/paiements", label: "Paiements", icon: "money" };
const FIGURES: NavLink = { href: "/admin/chiffres", label: "Chiffres", icon: "chart" };
const SETTINGS: NavLink = { href: "/admin/reglages", label: "Réglages", icon: "gear" };

/** Side menu: the work in the order it happens, then the studio. */
export const GROUPS = [
  { name: "Travail", links: [HOME, LEADS, QUOTES, PROJECTS] },
  { name: "Studio", links: [CLIENTS, PAYMENTS, FIGURES, SETTINGS] },
];
export const PAGES = GROUPS.flatMap((g) => g.links);

/** Under the thumb on a phone, the others are in the menu of the account. */
export const DOCK = { left: [HOME, LEADS], right: [PROJECTS, PAYMENTS], rest: [QUOTES, CLIENTS, FIGURES, SETTINGS] };

export const MAKE: { label: string; sheet: string; icon: IconName }[] = [
  { label: "Nouvelle demande", sheet: "new-lead", icon: "inbox" },
  { label: "Nouveau devis", sheet: "new-quote", icon: "doc" },
  { label: "Nouveau projet", sheet: "new-project", icon: "board" },
  { label: "Nouveau client", sheet: "new-client", icon: "people" },
];

export const isActive = (href: string, path: string) => (href === "/admin" ? path === href : path.startsWith(href));
export const sectionOf = (path: string) => PAGES.find((l) => l.href !== "/admin" && path.startsWith(l.href)) ?? HOME;

/** Where each kind of notice leads. Used by the bell and by the home page. */
export const TASK: Record<Task["kind"], { icon: IconName; path: string }> = {
  accepted: { icon: "check", path: "devis" },
  lead: { icon: "inbox", path: "demandes" },
  quote: { icon: "chat", path: "demandes" },
  delivery: { icon: "board", path: "projets" },
  payment: { icon: "money", path: "projets" },
  monthly: { icon: "money", path: "projets" },
};
