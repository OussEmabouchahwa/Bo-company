export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

export type PickDetail = { service: "video" | "ai" | "web" | "creative"; pkg?: string };
export const pickPackage = (detail: PickDetail) => {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("bo:pick", { detail }));
};
