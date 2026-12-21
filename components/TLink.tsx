"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useTransition } from "./Providers";

/** Link with the cinematic wipe between routes. Hash-only links stay on the page (handled by Lenis). */
export default function TLink({ href, onClick, children, ...rest }: ComponentProps<typeof Link>) {
  const { go } = useTransition();
  const h = typeof href === "string" ? href : href.pathname ?? "";
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (h.startsWith("#") || h.startsWith("http") || h.startsWith("mailto:")) return;
        e.preventDefault();
        go(h);
      }}
    >
      {children}
    </Link>
  );
}
