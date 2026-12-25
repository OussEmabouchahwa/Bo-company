"use client";

import { useState } from "react";
import { shareQuote } from "@/lib/admin/quote-actions";
import { toast } from "./bus";
import { Icon } from "./ui";

/** Sends the quote with its link. Each of the ways out marks it as sent, which also opens the link to the client. */
export default function SendQuote({ id, link, chat, mail }: { id: number; link: string; chat: string | null; mail: string | null }) {
  const [copied, setCopied] = useState(false);
  const share = () => void shareQuote(id);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          setCopied(true);
          share();
          toast({ text: "Lien copié : le client peut ouvrir le devis" });
        }}
        className={`btn btn-sm ${chat || mail ? "btn-ghost" : "btn-lime"}`}
      >
        <Icon name={copied ? "check" : "copy"} className="size-4" /> {copied ? "Lien copié" : "Copier le lien"}
      </button>
      {mail && (
        <a href={mail} onClick={share} className={`btn btn-sm ${chat ? "btn-ghost" : "btn-lime"}`}>
          <Icon name="mail" className="size-4" /> Envoyer par e-mail
        </a>
      )}
      {chat && (
        <a href={chat} onClick={share} target="_blank" rel="noopener noreferrer" className="btn btn-lime btn-sm">
          <Icon name="chat" className="size-4" /> Envoyer sur WhatsApp
        </a>
      )}
    </>
  );
}
