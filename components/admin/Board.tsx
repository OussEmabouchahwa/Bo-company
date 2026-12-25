"use client";

import Link from "next/link";
import { ViewTransition, startTransition, useOptimistic, useState } from "react";
import { moveProject } from "@/lib/admin/actions";
import { cx } from "@/lib/utils";
import { sayWithUndo } from "./forms";
import { Chip, Icon, QUIET } from "./ui";

export type Card = { id: number; status: string; title: string; client: string; service: string; price: string; due: { text: string; late: boolean } | null; /** percent */ paid: number | null; work: { done: number; all: number } | null };
type Column = { status: string; name: string; /** what the button says to bring a card to the next column */ next?: string; empty: string };

const DONE_SHOWN = 6;

/** Projects by step. The button moves a card forward, dragging it with a mouse puts it in any column. */
export default function Board({ columns, cards }: { columns: Column[]; cards: Card[] }) {
  const [shown, show] = useOptimistic(cards, (list, moved: { id: number; status: string }) => list.map((c) => (c.id === moved.id ? { ...c, status: moved.status } : c)));
  const [target, setTarget] = useState<string | null>(null);

  const move = (id: number, status: string) =>
    startTransition(async () => {
      show({ id, status });
      const fd = new FormData();
      fd.set("id", String(id));
      fd.set("status", status);
      const from = cards.find((c) => c.id === id)!.status;
      const answer = await moveProject(null, fd);
      if (answer?.ok) sayWithUndo(answer.ok, { action: moveProject, values: { id, status: from } });
    });

  const card = (c: Card, next?: { status: string; label: string }) => (
    <ViewTransition key={c.id} name={`projet-${c.id}`} share="morph" default="none">
      <li draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", String(c.id))} className="relative rounded-[20px] bg-ink/[0.07] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-inset ring-ink/10 transition-[box-shadow,background-color] duration-200 hover:bg-ink/[0.1] lg:cursor-grab">
        <Link href={`/admin/projets/${c.id}`} draggable={false} className="block font-semibold leading-snug after:absolute after:inset-0">
          {c.title}
        </Link>
        <p className="mt-1 text-sm text-ink/65">
          <span dir="auto">{c.client}</span> · {c.service}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold tabular-nums">
            {c.price}
            {c.paid !== null && <span className="ms-2 text-sm font-normal text-ink/65">{c.paid === 100 ? "payé" : `payé à ${c.paid} %`}</span>}
          </span>
          {c.due && <Chip tone={c.due.late ? "alert" : "plain"}>{c.due.text}</Chip>}
        </div>
        {c.work && (
          <div className="mt-3.5 flex gap-[3px]" role="img" aria-label={`${c.work.done} étapes faites sur ${c.work.all}`}>
            {Array.from({ length: c.work.all }, (_, i) => (
              <span key={i} className={cx("h-1.5 flex-1 rounded-full", i < c.work!.done ? "bg-lime" : "bg-ink/15")} />
            ))}
          </div>
        )}
        {next && (
          <button type="button" onClick={() => move(c.id, next.status)} className={cx(QUIET, "relative mt-4 w-full")}>
            {next.label} <Icon name="next" className="size-4" />
          </button>
        )}
      </li>
    </ViewTransition>
  );

  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 items-start gap-4 overflow-x-auto px-4 pb-2 lg:-m-0.5 lg:grid lg:grid-cols-4 lg:items-stretch lg:p-0.5">
      {columns.map((col, i) => {
        const list = shown.filter((c) => c.status === col.status);
        const next = col.next ? { status: columns[i + 1].status, label: col.next } : undefined;
        const folded = col.next ? [] : list.slice(DONE_SHOWN);
        return (
          <section
            key={col.status}
            aria-label={col.name}
            onDragOver={(e) => {
              e.preventDefault();
              setTarget(col.status);
            }}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setTarget(null)}
            onDrop={(e) => {
              e.preventDefault();
              setTarget(null);
              const id = Number(e.dataTransfer.getData("text/plain"));
              if (shown.some((c) => c.id === id && c.status !== col.status)) move(id, col.status);
            }}
            className={cx("glass w-[82vw] max-w-[340px] shrink-0 snap-start p-3 lg:w-auto lg:max-w-none", target === col.status && "outline-2 outline-lime")}
          >
            <h2 className="flex items-baseline justify-between px-2 pb-3 pt-2 font-semibold">
              {col.name} <span className="tabular-nums text-ink/60">{list.length}</span>
            </h2>
            <ul className="flex flex-col gap-3">{list.slice(0, col.next ? undefined : DONE_SHOWN).map((c) => card(c, next))}</ul>
            {!list.length && <p className="px-2 pb-6 pt-2 text-sm text-ink/60">{col.empty}</p>}
            {folded.length > 0 && (
              <details className="mt-3">
                <summary className={cx(QUIET, "w-full cursor-pointer list-none")}>Voir les {folded.length} autres</summary>
                <ul className="mt-3 flex flex-col gap-3">{folded.map((c) => card(c))}</ul>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}
