import QuoteAnswer, { PrintButton } from "@/components/QuoteAnswer";
import QuoteSheet from "@/components/QuoteSheet";
import { getDict } from "@/content";
import { dayOf, euro, fullDay } from "@/lib/admin/format";
import { getSharedQuote } from "@/lib/admin/quotes";
import { waLink } from "@/lib/site";

const LINK = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-lime";

export default async function SharedQuotePage({ params }: { params: Promise<{ token: string }> }) {
  const quote = await getSharedQuote((await params).token);
  if (!quote) return <main className="grid min-h-dvh place-items-center p-6 text-center text-[1.15rem]">{getDict("fr").quote.missing}</main>;
  const t = getDict(quote.locale).quote;
  const first = quote.total - Math.floor(quote.total / 2);
  return (
    <main className="mx-auto max-w-[820px] px-3 py-6 md:py-14">
      <QuoteSheet quote={quote}>
        {quote.state === "accepted" ? (
          <div className="mt-9 rounded-3xl bg-lime p-6 text-bg">
            <p className="text-xl font-bold">
              {t.accepted}, {fullDay(dayOf(quote.accepted_at!), quote.locale)}
            </p>
            <p className="mt-2 font-medium">{quote.plan === "half" ? t.nextStart.replace("{amount}", euro(first, quote.locale)) : t.next}</p>
          </div>
        ) : quote.state === "expired" ? (
          <p className="mt-9 rounded-3xl p-6 font-semibold ring-1 ring-ink/25">{t.expired}</p>
        ) : (
          <QuoteAnswer token={quote.token} t={t} />
        )}
      </QuoteSheet>
      <div className="no-print mt-5 flex flex-wrap justify-center gap-x-8 gap-y-1">
        <a href={waLink(t.questionMsg.replace("{number}", quote.number))} target="_blank" rel="noopener noreferrer" className={LINK}>
          {t.question}
        </a>
        <PrintButton label={t.print} look={LINK} />
      </div>
    </main>
  );
}
