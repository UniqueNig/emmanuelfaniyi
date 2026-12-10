"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

export type Currency = "NGN" | "USD";
export type Priced = { priceFrom: string | null; priceFromUsd: string | null };

const KEY = "studio-currency";
const listeners = new Set<() => void>();
let current: Currency | null = null;

/** A saved choice wins; otherwise naira on West African time, dollars elsewhere. */
function detect(): Currency {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "NGN" || saved === "USD") return saved;
  } catch {}
  return Intl.DateTimeFormat().resolvedOptions().timeZone === "Africa/Lagos" ? "NGN" : "USD";
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const getSnapshot = () => (current ??= detect());

export function setCurrency(c: Currency) {
  current = c;
  try {
    localStorage.setItem(KEY, c);
  } catch {}
  listeners.forEach((l) => l());
}

/** The visitor's currency, shared by every price on the page. Naira during SSR. */
export function useCurrency(): Currency {
  return useSyncExternalStore(subscribe, getSnapshot, () => "NGN");
}

/** True when there is a second (USD) price to switch to. */
export const hasDualPricing = (items: Priced[]) => items.some((s) => s.priceFrom && s.priceFromUsd);

/** The price to show in the given currency, or null for "Custom quote". */
export function priceIn(s: Priced, c: Currency): string | null {
  if (c === "USD") return s.priceFromUsd || null;
  return s.priceFrom || null;
}

/** Small ₦ / $ segmented switch. */
export function CurrencySwitch({ tone = "light", className }: { tone?: "light" | "band"; className?: string }) {
  const currency = useCurrency();
  return (
    <div
      role="radiogroup"
      aria-label="Currency"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border p-0.5 font-mono text-[11px]",
        tone === "band" ? "border-band-border bg-band-2" : "border-[color:var(--border)] bg-[color:var(--background)]",
        className
      )}
    >
      {(["NGN", "USD"] as const).map((c) => {
        const on = c === currency;
        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setCurrency(c)}
            className={cn(
              "rounded-full px-2.5 py-1 transition-colors",
              on
                ? "bg-brand-500 font-semibold text-ink-950"
                : tone === "band"
                  ? "text-band-muted hover:text-band-fg"
                  : "text-[color:var(--muted)] hover:text-[color:var(--foreground)]"
            )}
          >
            {c === "NGN" ? "₦ NGN" : "$ USD"}
          </button>
        );
      })}
    </div>
  );
}
