export type PriceRow = {
  id: string;
  /** euros */
  price: number;
  /** "from" price (starting at) */
  from?: boolean;
  /** billed monthly */
  monthly?: boolean;
  /** delivery estimate key, translated in content/*.ts → pricing.delivery */
  delivery?: "48h" | "3-7d" | "1w" | "quote";
};
export type PriceGroup = { id: "video" | "ai" | "web"; rows: PriceRow[] };

export const PRICING: PriceGroup[] = [
  {
    id: "video",
    rows: [
      { id: "reel", price: 15, delivery: "48h" },
      { id: "pack8", price: 95, monthly: true, delivery: "quote" },
      { id: "podcast", price: 55, delivery: "quote" },
      { id: "youtube", price: 40, from: true, delivery: "quote" },
    ],
  },
  {
    id: "ai",
    rows: [
      { id: "automation", price: 90, from: true, delivery: "3-7d" },
      { id: "assistant", price: 180, from: true, delivery: "3-7d" },
      { id: "monitoring", price: 18, monthly: true },
    ],
  },
  {
    id: "web",
    rows: [
      { id: "landing", price: 150, from: true, delivery: "1w" },
      { id: "business", price: 270, from: true, delivery: "quote" },
      { id: "app", price: 360, from: true, delivery: "quote" },
      { id: "store", price: 480, from: true, delivery: "quote" },
    ],
  },
];

export function formatEuro(n: number, locale: string) {
  const tag = locale === "ar" ? "ar-u-nu-latn" : locale;
  return new Intl.NumberFormat(tag, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
}
