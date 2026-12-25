import type { Locale } from "@/lib/site";
import { euro, shortDay } from "./format";

/** Ready messages for WhatsApp and e-mail, in the language the client chose on the site. The owner can still change them before sending. */
type Facts = { name: string; title?: string; amount?: number; day?: string; link?: string };
type Kind = "hello" | "quote" | "started" | "review" | "delivered" | "reminder";
type Words = { name: string; title: string; amount: string; day: string; link: string };

const TEXT: Record<Locale, Record<Kind, (w: Words) => string>> = {
  fr: {
    hello: (w) => `Bonjour ${w.name}, c'est Oussema de BO Studio. Merci pour votre demande.`,
    quote: (w) => `Bonjour ${w.name}, voici votre devis pour « ${w.title} » : ${w.amount}.${w.link && `\nVous pouvez le lire et l'accepter ici : ${w.link}`}`,
    started: (w) => `Bonjour ${w.name}, le travail a commencé sur « ${w.title} ». Je vous montre une première version dès qu'elle est prête.`,
    review: (w) => `Bonjour ${w.name}, une version de « ${w.title} » est prête. Dites-moi ce que vous souhaitez changer.`,
    delivered: (w) => `Bonjour ${w.name}, « ${w.title} » est livré.${w.amount && ` Il reste ${w.amount} à régler.`} Merci pour votre confiance !`,
    reminder: (w) => `Bonjour ${w.name}, petit rappel pour « ${w.title} » : ${w.amount}, prévu le ${w.day}. Merci !`,
  },
  en: {
    hello: (w) => `Hello ${w.name}, this is Oussema from BO Studio. Thank you for your request.`,
    quote: (w) => `Hello ${w.name}, here is your quote for "${w.title}": ${w.amount}.${w.link && `\nYou can read it and accept it here: ${w.link}`}`,
    started: (w) => `Hello ${w.name}, work has started on "${w.title}". I will show you a first version as soon as it is ready.`,
    review: (w) => `Hello ${w.name}, a version of "${w.title}" is ready. Tell me what you would like to change.`,
    delivered: (w) => `Hello ${w.name}, "${w.title}" is delivered.${w.amount && ` ${w.amount} is left to pay.`} Thank you for your trust!`,
    reminder: (w) => `Hello ${w.name}, a small reminder for "${w.title}": ${w.amount}, due on ${w.day}. Thank you!`,
  },
  es: {
    hello: (w) => `Hola ${w.name}, soy Oussema de BO Studio. Gracias por tu solicitud.`,
    quote: (w) => `Hola ${w.name}, este es tu presupuesto para «${w.title}»: ${w.amount}.${w.link && `\nPuedes leerlo y aceptarlo aquí: ${w.link}`}`,
    started: (w) => `Hola ${w.name}, ya he empezado a trabajar en «${w.title}». Te enseño una primera versión en cuanto esté lista.`,
    review: (w) => `Hola ${w.name}, hay una versión de «${w.title}» lista. Dime qué te gustaría cambiar.`,
    delivered: (w) => `Hola ${w.name}, «${w.title}» está entregado.${w.amount && ` Quedan ${w.amount} por pagar.`} ¡Gracias por tu confianza!`,
    reminder: (w) => `Hola ${w.name}, un pequeño recordatorio de «${w.title}»: ${w.amount}, previsto para el ${w.day}. ¡Gracias!`,
  },
  ar: {
    hello: (w) => `مرحبا ${w.name}، أنا أسامة من BO Studio. شكرا على طلبك.`,
    quote: (w) => `مرحبا ${w.name}، هذا عرض السعر الخاص بـ « ${w.title} »: ${w.amount}.${w.link && `\nيمكنك قراءته وقبوله هنا: ${w.link}`}`,
    started: (w) => `مرحبا ${w.name}، بدأ العمل على « ${w.title} ». سأريك نسخة أولى فور جاهزيتها.`,
    review: (w) => `مرحبا ${w.name}، نسخة من « ${w.title} » جاهزة. أخبرني بما تود تغييره.`,
    delivered: (w) => `مرحبا ${w.name}، تم تسليم « ${w.title} ».${w.amount && ` المبلغ المتبقي ${w.amount}.`} شكرا على ثقتك!`,
    reminder: (w) => `مرحبا ${w.name}، تذكير بسيط بخصوص « ${w.title} »: ${w.amount}، بتاريخ ${w.day}. شكرا!`,
  },
};

export function message(kind: Kind, locale: string, facts: Facts) {
  const l = locale in TEXT ? (locale as Locale) : "fr";
  const words = { name: facts.name, title: facts.title ?? "", amount: facts.amount ? euro(facts.amount, l) : "", day: facts.day ? shortDay(facts.day, l) : "", link: facts.link ?? "" };
  // a request without a name leaves "Bonjour , ..."
  return TEXT[l][kind](words).replace(/ ([,،])/, "$1");
}
