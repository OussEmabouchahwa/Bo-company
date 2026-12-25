import { euro, whatsapp } from "@/lib/admin/format";
import { message } from "@/lib/admin/messages";
import { Sheet } from "./forms";
import { Icon } from "./ui";

type Ready = { title: string; text: string };

/** Ready messages, in the language of the client. They open in WhatsApp or the mail app, where they can still be changed. */
export default function WriteTo({ phone, email, messages }: { phone: string; email: string; messages: Ready[] }) {
  if (!whatsapp(phone, "") && !email) return null;
  return (
    <Sheet label="Écrire au client" title="Écrire au client" icon="chat">
      <p className="mb-5 text-ink/70">Le message s'ouvre dans {whatsapp(phone, "") ? "WhatsApp" : "votre messagerie"}, vous pouvez le changer avant de l'envoyer.</p>
      <ul className="flex flex-col gap-3">
        {messages.map((m) => (
          <li key={m.title}>
            <a href={whatsapp(phone, m.text) ?? `mailto:${encodeURIComponent(email)}?subject=BO%20Studio&body=${encodeURIComponent(m.text)}`} target="_blank" rel="noopener noreferrer" className="group block rounded-2xl bg-black/30 p-4 ring-1 ring-inset ring-ink/12 transition-colors hover:ring-lime">
              <span className="flex items-center justify-between gap-3 font-semibold">
                {m.title} <Icon name="next" className="size-4 text-ink/50 group-hover:text-lime" />
              </span>
              <span className="mt-1.5 block whitespace-pre-wrap text-sm leading-relaxed text-ink/75" dir="auto">
                {m.text}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

/** The four moments of a project when the client expects a word. */
export function projectMessages(p: { client: string; title: string; locale: string; owed: number }, late?: { amount: number; due_on: string }): Ready[] {
  const facts = { name: p.client, title: p.title };
  return [
    { title: "Le travail commence", text: message("started", p.locale, facts) },
    { title: "Une version est prête", text: message("review", p.locale, facts) },
    { title: p.owed ? `C'est livré, il reste ${euro(p.owed)}` : "C'est livré", text: message("delivered", p.locale, { ...facts, amount: p.owed }) },
    ...(late ? [{ title: "Rappel de paiement", text: message("reminder", p.locale, { ...facts, amount: late.amount, day: late.due_on }) }] : []),
  ];
}
