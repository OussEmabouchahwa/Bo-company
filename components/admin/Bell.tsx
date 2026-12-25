"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { markSeen } from "@/lib/admin/actions";
import type { Notice } from "@/lib/admin/data";
import { ago } from "@/lib/admin/format";
import { cx } from "@/lib/utils";
import Pop from "./Pop";
import { toast } from "./bus";
import { TASK } from "./links";
import { Icon } from "./ui";

const EVERY = 45_000;

/** Notices, asked again every 45 seconds while the page is visible, and as soon as you come back to it. */
export default function Bell({ first }: { first: Notice[] }) {
  const router = useRouter();
  const [list, setList] = useState(first);
  const known = useRef(new Set(first.map((n) => n.key)));
  // the count goes as soon as the window opens, the marks stay until it is read again
  const [opened, setOpened] = useState<string[]>([]);
  const unseen = list.filter((n) => !n.seen && !opened.includes(n.key)).length;

  useEffect(() => {
    setList(first);
    first.forEach((n) => known.current.add(n.key));
  }, [first]);

  useEffect(() => {
    const ask = async () => {
      if (document.hidden && !("Notification" in window && Notification.permission === "granted")) return;
      const answer = await fetch("/admin/live").catch(() => null);
      if (!answer?.ok) return;
      const now: Notice[] = await answer.json();
      const fresh = now.filter((n) => !known.current.has(n.key));
      fresh.forEach((n) => known.current.add(n.key));
      setList(now);
      if (!fresh.length) return;
      toast({ text: fresh.length === 1 ? `${fresh[0].who} : ${fresh[0].what}` : `${fresh.length} nouvelles notifications` });
      if (document.hidden) new Notification("BO Studio", { body: `${fresh[0].who} : ${fresh[0].what}`, icon: "/apple-touch-icon.png", tag: fresh[0].key });
      if (!document.querySelector("dialog[open]")) router.refresh();
    };
    const timer = setInterval(ask, EVERY);
    const back = () => !document.hidden && ask();
    document.addEventListener("visibilitychange", back);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, [router]);

  // the tab says it too, and says it again when a page brings its own title
  useEffect(() => {
    const write = () => {
      const plain = document.title.replace(/^\(\d+\) /, "");
      const wanted = unseen ? `(${unseen}) ${plain}` : plain;
      if (document.title !== wanted) document.title = wanted;
    };
    write();
    const titles = new MutationObserver(write);
    titles.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => titles.disconnect();
  }, [unseen]);

  const seen = () => {
    const keys = list.filter((n) => !n.seen).map((n) => n.key);
    if (!keys.length) return;
    setOpened(keys);
    markSeen(keys);
  };

  return (
    <Pop label="Notifications" icon="bell" badge={unseen} width={410} onOpen={seen}>
      <div className="flex min-h-11 items-center justify-between gap-3 pe-1 ps-3.5">
        <h2 className="text-lg font-bold">Notifications</h2>
        <Alerts />
      </div>
      {list.length ? (
        <ul className="rise mt-1">
          {list.map((n, i) => (
            <li key={n.key} style={{ ["--i" as string]: Math.min(i, 8) }}>
              <Link href={`/admin/${TASK[n.kind].path}/${n.id}`} className="flex items-start gap-3.5 rounded-2xl px-3 py-3 transition-colors hover:bg-ink/[0.07]">
                <span className={cx("grid size-10 shrink-0 place-items-center rounded-full", n.kind === "accepted" ? "bg-lime text-bg" : n.late ? "bg-ink text-bg" : "bg-ink/10")}>
                  <Icon name={n.late ? "alert" : TASK[n.kind].icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-left font-semibold" dir="auto">
                    {n.who}
                  </span>
                  <span className="block text-sm leading-snug text-ink/75">{n.what}</span>
                  <span className="mt-0.5 block text-xs text-ink/60" suppressHydrationWarning>
                    {ago(n.at)}
                  </span>
                </span>
                {!n.seen && (
                  <span className="mt-2 size-2.5 shrink-0 rounded-full bg-lime">
                    <span className="sr-only">Nouveau</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-3.5 pb-6 pt-3 text-ink/70">Tout est à jour. Une nouvelle demande, un devis accepté ou un retard s'affiche ici tout seul.</p>
      )}
    </Pop>
  );
}

/** System notifications while the admin is open in a tab that is not in front. */
function Alerts() {
  const [state, setState] = useState(() => ("Notification" in window ? Notification.permission : "denied"));
  if (state === "granted") return <span className="flex items-center gap-1.5 pe-2 text-sm text-ink/65"><Icon name="check" className="size-4 text-lime" /> Alertes activées</span>;
  if (state === "denied") return null;
  return (
    <button type="button" onClick={async () => setState(await Notification.requestPermission())} className="min-h-11 rounded-full px-3 text-sm font-semibold underline underline-offset-4 hover:text-lime">
      Activer les alertes
    </button>
  );
}
