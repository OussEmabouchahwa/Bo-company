import { getDict } from "@/content";
import { PRICING } from "@/lib/pricing";

/** Services, packages and prices as shown on the site: nothing is written twice. */
const fr = getDict("fr");

export const SERVICES = ["video", "ai", "web", "creative"] as const;
export type Service = (typeof SERVICES)[number];
export const SERVICE: Record<Service, string> = fr.builder.services;

export const OFFERS = SERVICES.map((service) => {
  const group = PRICING.find((g) => g.id === service);
  const names: Record<string, string> = group ? fr.pricing.groups[group.id].rows : {};
  return { service, name: SERVICE[service], rows: (group?.rows ?? []).map((row) => ({ ...row, name: names[row.id] })) };
});

/** The package, or undefined for a made-to-measure job. */
export const findOffer = (service: string, id: string) => OFFERS.find((o) => o.service === service)?.rows.find((row) => row.id === id);
export const offerName = (service: string, id: string) => findOffer(service, id)?.name ?? `${SERVICE[service as Service] ?? service} sur mesure`;

export const LEAD_STATUS = { new: "Nouvelle", talking: "En discussion", quoted: "Devis envoyé", won: "Gagnée", lost: "Perdue" } as const;
export type LeadStatus = keyof typeof LEAD_STATUS;
export const LEAD_STATUSES = Object.keys(LEAD_STATUS) as LeadStatus[];

export const PROJECT_STATUS = { todo: "À démarrer", doing: "En cours", review: "En validation", done: "Livré" } as const;
export type ProjectStatus = keyof typeof PROJECT_STATUS;
export const PROJECT_STATUSES = Object.keys(PROJECT_STATUS) as ProjectStatus[];

/** How a project is paid. The first one is the rule written on the site. */
export const PLANS = { half: "50 % au départ, 50 % à la livraison", end: "En une fois, à la livraison", month: "Tous les mois", none: "Je les ajoute moi-même" } as const;
export type Plan = keyof typeof PLANS;
