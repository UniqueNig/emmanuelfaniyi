"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Mail, Plus, X } from "lucide-react";
import { WhatsappIcon } from "@/components/icons/brand";
import { whatsappLink } from "@/lib/phone";
import { cn } from "@/lib/cn";
import { CurrencySwitch, hasDualPricing, priceIn, useCurrency } from "./currency";

export type QuoteService = {
  id: string;
  title: string;
  description: string;
  priceFrom: string | null;
  priceFromUsd: string | null;
  timeline: string | null;
  features: string[];
};

const waClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-4 py-3 text-sm font-semibold text-ink-950 transition-opacity";
const mailClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-band-border px-4 py-3 text-sm font-semibold text-band-fg transition-colors hover:border-brand-500/60 disabled:hover:border-band-border";

/** "₦250,000" -> { symbol: "₦", amount: 250000 }; null when it isn't a plain price. */
function parsePrice(p: string | null): { symbol: string; amount: number } | null {
  const m = p?.trim().match(/^([^\d\s]+)\s?([\d,]+(?:\.\d+)?)\s*$/);
  if (!m) return null;
  return { symbol: m[1]!, amount: Number(m[2]!.replace(/,/g, "")) };
}

/**
 * Services list with an "Add" toggle per row and a brief card that sends the
 * picked services to the owner on WhatsApp or by email.
 */
export function ServicesQuote({
  services,
  ownerName,
  phone,
  email,
}: {
  services: QuoteService[];
  ownerName: string;
  phone?: string | null;
  email?: string | null;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const currency = useCurrency();
  const dual = hasDualPricing(services);
  const chosen = services.filter((s) => picked.includes(s.id));
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  // Only add up prices when every picked one is a plain amount in one currency.
  const total = useMemo(() => {
    const prices = chosen.map((s) => parsePrice(priceIn(s, currency)));
    if (prices.length === 0 || prices.some((p) => !p)) return null;
    const symbol = prices[0]!.symbol;
    if (prices.some((p) => p!.symbol !== symbol)) return null;
    const sum = prices.reduce((n, p) => n + p!.amount, 0);
    return `${symbol}${sum.toLocaleString("en-US")}`;
  }, [chosen, currency]);

  const first = ownerName.split(/\s+/)[0];
  const message = [
    `Hi ${first}, I'd like a quote for:`,
    ...chosen.map((s) => `- ${s.title}`),
    "",
    "About my project: ",
  ].join("\n");
  const wa = phone ? whatsappLink(phone, message) : null;
  const mail = email
    ? `mailto:${email}?subject=${encodeURIComponent("Project brief")}&body=${encodeURIComponent(message)}`
    : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
      <div>
      {dual && (
        <div className="mb-4 flex items-center justify-end gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-band-muted">
          Show prices in <CurrencySwitch tone="band" />
        </div>
      )}
      <ol className="flex flex-col">
        {services.map((s, i) => {
          const on = picked.includes(s.id);
          return (
            <li key={s.id} id={`service-${s.id}`} className="group scroll-mt-32 border-b border-band-border py-6 first:border-t">
              <div className="flex items-start gap-4 sm:gap-6">
                <span className="mt-2 font-mono text-[11px] text-band-muted">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h3 className="font-display text-2xl font-bold text-band-fg transition-colors group-hover:text-brand-400 sm:text-3xl">
                      {s.title}
                    </h3>
                    <span aria-hidden className="hidden h-px min-w-8 flex-1 translate-y-[-0.35em] border-b border-dashed border-band-border sm:block" />
                    <span className="font-mono text-sm text-brand-400">
                      {priceIn(s, currency) ? `from ${priceIn(s, currency)}` : "Custom quote"}
                    </span>
                  </div>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-band-muted">{s.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {s.timeline && (
                      <span className="rounded-full bg-band-2 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-band-fg">
                        {s.timeline}
                      </span>
                    )}
                    {s.features.slice(0, 3).map((f) => (
                      <span
                        key={f}
                        className="hidden rounded-full border border-band-border px-2.5 py-1 text-[11px] text-band-muted md:inline"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(s.id)}
                  aria-pressed={on}
                  aria-label={on ? `Remove ${s.title} from brief` : `Add ${s.title} to brief`}
                  className={cn(
                    "mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                    on
                      ? "border-brand-500 bg-brand-500 text-ink-950"
                      : "border-band-border bg-band-2 text-band-fg hover:border-brand-500/60"
                  )}
                >
                  {on ? <Check size={13} strokeWidth={3} /> : <Plus size={13} />}
                  <span className="hidden sm:inline">{on ? "Added" : "Add"}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      </div>

      {/* Brief card */}
      <aside id="brief" className="scroll-mt-32 rounded-3xl border border-band-border bg-band-2/80 p-5 backdrop-blur lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-band-muted">Your brief</p>
          <span className="rounded-full bg-band px-2 py-0.5 font-mono text-[10px] text-band-fg">
            {chosen.length} {chosen.length === 1 ? "service" : "services"}
          </span>
        </div>

        <div className="mt-4 min-h-24 border-y border-dashed border-band-border py-3">
          {chosen.length === 0 ? (
            <p className="py-6 text-center text-sm text-band-muted">Nothing added yet. Pick what you need.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              <AnimatePresence initial={false}>
                {chosen.map((s) => (
                  <motion.li
                    key={s.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center justify-between gap-2 overflow-hidden text-sm text-band-fg"
                  >
                    <span className="truncate py-1">{s.title}</span>
                    <button
                      type="button"
                      onClick={() => toggle(s.id)}
                      aria-label={`Remove ${s.title}`}
                      className="shrink-0 rounded-full p-1 text-band-muted hover:text-band-fg"
                    >
                      <X size={13} />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>

        {total && (
          <p className="mt-3 flex items-baseline justify-between font-mono text-xs text-band-muted">
            Starting from <span className="text-base font-semibold text-band-fg">{total}</span>
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2">
          {/* Real links only once something is picked; until then, disabled
              buttons, so search engines never meet a link with no address. */}
          {wa &&
            (chosen.length ? (
              <a href={wa} target="_blank" rel="noreferrer noopener" className={waClass}>
                <WhatsappIcon size={15} />
                Send on WhatsApp
              </a>
            ) : (
              <button type="button" disabled className={cn(waClass, "opacity-40")}>
                <WhatsappIcon size={15} />
                Send on WhatsApp
              </button>
            ))}
          {mail &&
            (chosen.length ? (
              <a href={mail} className={mailClass}>
                <Mail size={15} />
                Send by email
              </a>
            ) : (
              <button type="button" disabled className={cn(mailClass, "opacity-40")}>
                <Mail size={15} />
                Send by email
              </button>
            ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-band-muted">I&apos;ll reply with a quote for your project.</p>
      </aside>
    </div>
  );
}
