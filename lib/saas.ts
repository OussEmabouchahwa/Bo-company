/**
 * Example data for the client dashboard (/[locale]/dashboard). Texts live in content/*.ts → dashboard.services.
 * shortcut: fixed sample numbers, replace getStats() with a call to the client's assistant once accounts exist.
 */
export const SERVICES = ["shop", "clinic", "bakery"] as const;
export type ServiceId = (typeof SERVICES)[number];
export type Period = 7 | 30;

type Sample = {
  /** orders or visits per day, oldest first, 30 days */
  daily: number[];
  /** messages answered per order or visit */
  messages: number;
  /** average order, or none when the service does not sell */
  basket?: { amount: number; currency: "TND" | "EUR" };
  /** share of orders passed to a person */
  handoff: number;
  /** percentages, same order as the labels in content/*.ts */
  tops: number[];
  sources: number[];
  /** index of the recent rows that wait for the owner */
  waiting: number[];
  demo?: string;
};

/** Last day of the sample, fixed so the page renders the same on the server and in the browser. */
const LAST_DAY = Date.UTC(2026, 11, 20);

export const SAMPLE: Record<ServiceId, Sample> = {
  shop: {
    daily: [3, 4, 2, 5, 6, 7, 5, 4, 3, 5, 4, 6, 8, 7, 5, 4, 6, 5, 7, 9, 8, 6, 5, 7, 6, 8, 10, 11, 9, 8],
    messages: 9,
    basket: { amount: 46, currency: "TND" },
    handoff: 0.09,
    tops: [44, 27, 16, 13],
    sources: [52, 36, 12],
    waiting: [1],
  },
  clinic: {
    daily: [11, 9, 12, 10, 13, 6, 0, 12, 10, 11, 14, 12, 7, 0, 13, 11, 12, 10, 15, 6, 0, 14, 12, 13, 11, 16, 8, 0, 9, 0],
    messages: 6,
    handoff: 0.07,
    tops: [38, 26, 21, 15],
    sources: [68, 32],
    waiting: [1],
    demo: "doctor-assistant",
  },
  bakery: {
    daily: [2, 3, 4, 5, 6, 0, 2, 3, 3, 4, 6, 7, 0, 3, 2, 4, 5, 6, 8, 0, 3, 4, 3, 5, 7, 9, 0, 4, 5, 0],
    messages: 8,
    basket: { amount: 42, currency: "EUR" },
    handoff: 0.12,
    tops: [41, 28, 18, 13],
    sources: [71, 29],
    waiting: [1],
    demo: "bakery-assistant",
  },
};

export function getStats(id: ServiceId, period: Period) {
  const s = SAMPLE[id];
  const daily = s.daily.slice(-period).map((n, i) => ({ n, date: new Date(LAST_DAY - (period - 1 - i) * 864e5) }));
  const orders = daily.reduce((sum, d) => sum + d.n, 0);
  return {
    daily,
    orders,
    messages: orders * s.messages,
    /** sales when the service sells, otherwise reminders: one per visit */
    third: s.basket ? orders * s.basket.amount : orders,
    currency: s.basket?.currency,
    handoff: Math.round(orders * s.handoff),
    best: daily.reduce((a, b) => (b.n > a.n ? b : a)),
  };
}
