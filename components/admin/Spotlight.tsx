"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** The studio light behind the glass. It swings when the section changes, then rests: no work for the computer while you read. */
export function Spotlight() {
  return <div className="spot" data-scene={usePathname().split("/")[2] ?? "accueil"} aria-hidden />;
}

/** True between a press on a link and the arrival of its page. */
export function useBusy() {
  const path = usePathname();
  const [target, setTarget] = useState("");
  useEffect(() => {
    const press = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>("a[href^='/admin']");
      if (link && !link.target && !link.pathname.startsWith("/admin/export") && !e.ctrlKey && !e.metaKey && !e.shiftKey && link.pathname !== location.pathname) setTarget(link.pathname);
    };
    document.addEventListener("click", press);
    return () => document.removeEventListener("click", press);
  }, []);
  return target !== "" && target !== path;
}
