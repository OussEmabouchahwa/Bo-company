"use client";

import { useState } from "react";
import { cx } from "@/lib/utils";

export type Month = { month: string; name: string; short: string; total: number; amount: string };

/** Money received over 12 months. The big figure is the current month, or the bar under the pointer. */
export default function Income({ months, trend }: { months: Month[]; trend: string }) {
  const last = months.length - 1;
  const [over, setOver] = useState<number | null>(null);
  const at = over ?? last;
  const top = Math.max(...months.map((m) => m.total), 1);
  return (
    <>
      <h2 className="font-semibold">Encaissé en {months[at].name}</h2>
      <p className="mt-3 text-[clamp(2.4rem,1.6rem+3.4vw,4.2rem)] font-bold leading-none tracking-tight tabular-nums">{months[at].amount}</p>
      <p className="mt-3 text-sm text-ink/70">{at === last ? trend : months[at].month.slice(0, 4)}</p>
      <div className="flex min-h-52 flex-1 flex-col pt-8" aria-hidden>
        <div className="flex flex-1 items-stretch border-b border-ink/20" onPointerLeave={() => setOver(null)}>
          {months.map((m, i) => (
            <div key={m.month} className="flex flex-1 items-end justify-center" onPointerEnter={() => setOver(i)}>
              <div className={cx("min-h-[2px] w-[62%] max-w-9 rounded-t transition-colors", i === at ? "bg-lime" : "bg-ink/20")} style={{ height: `${(m.total / top) * 100}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex text-xs text-ink/65">
          {months.map((m, i) => (
            <span key={m.month} className={cx("flex-1 text-center", i === at && "font-semibold text-ink")}>
              <span className="uppercase sm:hidden">{m.short[0]}</span>
              <span className="hidden sm:inline">{m.short}</span>
            </span>
          ))}
        </div>
      </div>
      <table className="sr-only">
        <caption>Encaissé par mois</caption>
        <tbody>
          {months.map((m) => (
            <tr key={m.month}>
              <th scope="row">
                {m.name} {m.month.slice(0, 4)}
              </th>
              <td>{m.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
