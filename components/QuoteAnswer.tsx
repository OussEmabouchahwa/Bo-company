"use client";

import { useEffect, useState, useTransition } from "react";
import type { Dict } from "@/content";
import { acceptQuote, openedQuote } from "@/lib/admin/quote-actions";

/** The button of the client. The page changes to "accepted" by itself once the server has kept the answer. */
export default function QuoteAnswer({ token, t }: { token: string; t: Dict["quote"] }) {
  const [pending, start] = useTransition();
  const [failed, fail] = useState(false);
  useEffect(() => void openedQuote(token), [token]);
  return (
    <div className="no-print mt-9">
      <button type="button" disabled={pending} onClick={() => start(async () => fail(!(await acceptQuote(token))))} className="btn btn-lime w-full justify-center text-base!">
        {pending ? t.wait : t.accept}
      </button>
      <p role="status" className="mt-3 text-center text-sm text-ink/70">
        {failed ? t.failed : t.sure}
      </p>
    </div>
  );
}

export function PrintButton({ label, look }: { label: string; look: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={look}>
      {label}
    </button>
  );
}
