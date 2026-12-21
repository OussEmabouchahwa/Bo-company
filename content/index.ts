import type { Locale } from "@/lib/site";
import type { Dict } from "./en";
import en from "./en";
import fr from "./fr";
import es from "./es";
import ar from "./ar";

const dicts: Record<Locale, Dict> = { en, fr, es, ar };
export const getDict = (l: Locale): Dict => dicts[l];
export type { Dict };
