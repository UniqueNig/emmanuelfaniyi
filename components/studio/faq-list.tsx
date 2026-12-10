"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export type FaqItem = { id: string; question: string; answer: string };

/** Numbered accordion; one answer open at a time. */
export function FaqList({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const base = useId();

  return (
    <ul className="flex flex-col gap-3">
      {items.map((f, i) => {
        const on = open === f.id;
        const panelId = `${base}-${f.id}`;
        return (
          <li
            key={f.id}
            className={cn(
              "overflow-hidden rounded-2xl border bg-[color:var(--surface)] transition-colors",
              on ? "border-brand-500/50" : "border-[color:var(--border)]"
            )}
          >
            <h3 className="font-sans text-base font-semibold tracking-normal sm:text-lg">
              <button
                type="button"
                aria-expanded={on}
                aria-controls={panelId}
                onClick={() => setOpen(on ? null : f.id)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left"
              >
                <span className={cn("font-mono text-[11px] transition-colors", on ? "text-accent-ink" : "text-[color:var(--muted)]")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1">{f.question}</span>
                <span
                  className={cn(
                    "inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                    on
                      ? "rotate-45 border-brand-500 bg-brand-500 text-ink-950"
                      : "border-[color:var(--border)] text-[color:var(--muted)]"
                  )}
                >
                  <Plus size={15} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div
                  id={panelId}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="whitespace-pre-line px-5 pb-5 pl-[3.25rem] text-[15px] leading-relaxed text-[color:var(--muted)]">
                    {f.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
